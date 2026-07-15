const authOptions = {
  // Your secret key here
  secret: 'say_lalisa_love_me_lalisa_love_me_hey',
  // Your NextAuth URL here
  serverURL: 'https://front.dzawj2e4iqic4.amplifyapp.com/' // Update this with your actual NextAuth URL
};
import openai from '@/utils/openai';
import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';
import { getServerSession } from "next-auth";


const prisma = new PrismaClient();

export async function GET() {
    try {
      const session = await getServerSession({ ...authOptions });
      if (!session) {
        return NextResponse.json({message:"Not authenticated"},
            {status:401})
      }

      const userEmail = session?.user?.email ?? null;
      
      const userEmailString = userEmail as string;

      const user = await prisma.user.findUnique({
        where: {
          email: userEmailString
        }
      });
     
      
      //return NextResponse.json({ authenticated: !!session,user});
        const questionsWithChineseTextAndAnswer = await prisma.question.findMany({
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  user_id: user?.id,
                  file_id: null
                },
                select: {
                  answer_text: true
                }
              }
            }
          });
      
          const name= await prisma.question.findUnique({
            where: {
              question_id: 1 // Specify the question_id here

            },
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  question_id: 1 ,// Filter answers based on the question_id
                  user_id: user?.id,
                  file_id: null
                },
                select: {
                  answer_text: true
                }
              }
            }
          });

          const basic_info= await prisma.question.findFirst({
            where: {
              related_topic_id: 1
            },
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  user_id: user?.id,
                  file_id: null
                },
                select: {
                  answer_text: true
                }
              }
            }
          });

          const potential_major_exploration= await prisma.question.findFirst({
            where: {
              related_topic_id: 7 // Specify the related_topic_id here
            },
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  user_id: user?.id,
                  file_id: null
                },
                select: {
                  answer_text: true
                }
              }
            }
          });

          const major_preferences=await prisma.question.findFirst({
            where: {
              related_topic_id: 5 // Specify the related_topic_id here
            },
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  user_id: user?.id,
                  file_id: null
                },
                select: {
                  answer_text: true
                }
              }
            }
          });

          const college_preferences= await prisma.question.findUnique({
            where: {
              question_id: 17 // Specify the question_id here
            },
            select: {
              question_text_ch: true,
              answers: {
                where: {
                  question_id: 1 // Filter answers based on the question_id
                },
                select: {
                  answer_text: true
                }
              }
            }
          });


      let firstpage_summary = `Your role is that of an elder. Based on the questionnaire provided by student ${JSON.stringify(name)}, please rewrite a story-like summary. Use the format of a letter and the second person, with the closing as ChatIvy. Keep it under 500 words. Please maintain the style consistent with the example: "Hello, student. In this test, I see that you are...; you are a wise and learned researcher with an inexhaustible curiosity, strong logic, and extraordinary insight. Your thirst for knowledge drives you to the forefront of exploring the unknown. You are rational, emphasizing logical analysis, skilled in abstract thinking, always ready to uncover the truth": ${JSON.stringify(name)} ${JSON.stringify(basic_info)} ${JSON.stringify(major_preferences)} ${JSON.stringify(college_preferences)}`;

      let major_prompt_one = `You are a top study abroad consultant with years of educational experience, skilled in understanding students' characteristics and making recommendations based on basic data. Your task is to help me recommend the most suitable majors for this high school student based on their questionnaire. Provide detailed reasons for each recommendation, using details from the questionnaire, and include enough reasoning. In the questionnaire, the student will rate the importance of each question or factor (0 meaning not important at all, 5 meaning very important), and these ratings should influence the final recommendation. Your specific tasks are divided into two steps: first, recommend 10 majors based on the provided information, giving reasons for each. Second, from these 10 recommended majors, select the 3 most suitable ones based on additional information, providing reasons and explaining how well these majors match the student. I hope the document contains 10 recommended majors with reasons, and 3 best-fit majors with reasons, with each reason being no less than 300 words. When you are ready, please provide the student's information.`

      let major_prompt_two = `Based on the following questionnaire information, please provide the first step of 10 major recommendations, emphasizing the factors the student has rated. Each recommendation should be at least 300 words. Separate each recommendation with a blank line and list them in a numbered format: ${JSON.stringify(name)}, ${JSON.stringify(basic_info)}, ${JSON.stringify(major_preferences)}`;

      let major_prompt_three = `Based on the following additional information (enclosed in triple quotes), continue to select the 3 most suitable majors from the 10 previously recommended. Provide more detailed reasons for recommending these three majors, with sufficient details, evidence, and reasoning processes. Each reason should be no less than 300 words. Also, provide the major matching degree (0 being least matching, 100 being most matching), with the matching degree in parentheses next to the major name. Please separate each paragraph with a blank line: ${JSON.stringify(college_preferences)}`;




      let chatCompletion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: firstpage_summary }],
            model: 'gpt-3.5-turbo',
        });

        const generated_summary = chatCompletion.choices[0].message.content;
        

        chatCompletion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: major_prompt_one + major_prompt_two + questionsWithChineseTextAndAnswer }],
            model: 'gpt-3.5-turbo',
        });

        const generated_major_prompt_two = chatCompletion.choices[0].message.content;
       
        chatCompletion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: major_prompt_three  }],
            model: 'gpt-3.5-turbo',
        });
        
        const generated_major_prompt_three = chatCompletion.choices[0].message.content;
        let major_prompt_four =` Please list the names of the three majors recommended in the previous answer: use this information ${generated_major_prompt_three} , with a blank line between the scores of the three majors `

         chatCompletion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: major_prompt_four }],
            model: 'gpt-3.5-turbo',
        });
        const major_list = chatCompletion.choices[0].message.content;

        let potential_major = ` Difficulty of Study: Some majors may involve very high levels of difficulty, such as requiring deep understanding of complex theories and concepts, or mastering a series of intricate techniques and skills. Practical Opportunities: Some majors may lack sufficient practical opportunities, causing students to potentially struggle to connect theory with practical application. Career Prospects: Some majors may lack clear or extensive career prospects, making it difficult for students to find relevant jobs after graduation. Competitive Pressure: Some majors may experience high levels of competitive pressure, as popular fields may see a large number of students vying for limited employment opportunities. Professional Requirements: Some majors may have strict course or credit requirements, potentially limiting students' time and opportunities to explore their interests and potential. Work Pressure: Some majors may lead to high-pressure jobs, such as those in fields like medicine, law, or finance, which often require working under stress and for long hours. Dependence on Economic Environment or Policies: Some majors may be influenced by changes in the economic environment or policies, affecting the employment market and salary levels in that field. For example, fields related to finance or energy might be impacted by global economic or energy policies. Rapidly Changing Industry Environment: Some majors might face rapidly changing industry environments, such as in technology or media, where students need to continuously learn and update their knowledge and skills. As a university advisor, please provide the drawbacks of the following three majors based on these eight dimensions: ${major_list}. Each dimension should be listed, and if there are no apparent drawbacks in a dimension, please state so. Please be as detailed and detailed as possible, providing sufficient evidence and examples. Include personal feelings in your descriptions to make them more emotional. After each reason, add a detailed example, and extend and make the reasons more detailed. Please separate the eight dimensions for each major with blank lines, listing the major name on a separate line as the title, and numbering each dimension from 1 to 8.`
        chatCompletion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: potential_major }],
            model: 'gpt-3.5-turbo',
        });
        const generated_potential_major = chatCompletion.choices[0].message.content;
        let column_AU="jjj"

      let Correspondence_college_recommendations = `Students hope to pursue undergraduate studies in ${column_AU} countries, possibly in the fields of ${major_list}; please recommend two representative universities for each of these majors in each country, along with detailed reasons for each recommendation. Each reason should be at least 300 words. Please list the three majors in numerical order and provide the recommended two universities for each major in each country in a list format.`
      let Correspondence_Courses = `Assuming the three most suitable recommended majors for the user are ${major_list}, please list the 7 foundational undergraduate courses and 3 advanced courses for each major (in both Chinese and English). Format the course names as follows: Major name (专业名); Course name (课程名).`
      let Major_development_history = `Please list the five most significant milestones in the history of each of the following three majors over the past 50 years, including the dates and their impacts: ${major_list}. Each description of a milestone and its impact should be no less than 200 words. Include a blank line between each milestone and between each major's milestones.`
      let Cutting_edge_field = `Please list three cutting-edge academic fields and three leading industrial fields for each of the following three majors: ${major_list}. Provide detailed descriptions for each field, with each description being no less than 200 words. Include a blank line between each field and between each major's fields.`


      let Visualization_p1 = `1. Knowledge Mastery: This dimension can be measured through tests or assessments to evaluate the student's understanding of the core concepts and skills of the subject. This might include the student's classroom performance, assignments, projects, test scores, and exam results.
      2. Interest Level: This dimension can be measured through surveys or questionnaires to assess the student's interest in the subject. This may include how often the student chooses to study the subject, the time invested in the subject, and the student's self-motivation in the subject.
      3. Practical Application: This dimension can be evaluated by assessing the student's ability to apply the subject practically. This may involve the student's performance in experiments, projects, or internships, and how they apply the knowledge they have learned to real-world problems.
      4. Innovative Capability: This dimension can be measured by observing the student's innovative performance in the subject. This could include whether they can propose new ideas, develop new problem-solving methods, or create new works.
      5. Future Commitment: This dimension can be measured by asking the student about their willingness to dedicate more time and effort to this subject. This might include their plans for future work or further study in this field.
      Please score each of the student's subjects on these five dimensions (0-5 points) based on the following survey results, and return in the format: 'Subject Name: score, score, score, score, score'. Include a blank line between the scores for each subject and ensure the use of the subject names in Chinese. Use this related information: ${JSON.stringify(potential_major_exploration)}. Provide the scores directly without any analysis. Example format: 5, 5, 5, 5, 5; 4, 5, 4, 4, 5; 5, 4, 5, 5, 4; 3, 3, 4, 3, 4. Insert a blank line between the scores of each major.`

      let Visualization_p2 = `Please score the student's top three recommended majors ${major_list} on the following five dimensions (0-5 points): ${JSON.stringify(basic_info)}, ${JSON.stringify(major_preferences)}, ${JSON.stringify(college_preferences)}. Provide the scores directly without any analysis. Use the format: 5, 5, 5, 5, 5; 4, 5, 4, 4, 5; 5, 4, 5, 5, 4; 3, 3, 4, 3, 4. Insert a blank line between the scores for each major.`

      let Visualization_p3 = `Based on the format and content in the following paragraph and the user's survey information, provide a detailed analysis and summary for the recommended majors ${major_list} and their corresponding five dimensions: 'Knowledge Mastery', 'Interest Level', 'Practical Application Capability', 'Innovative Capability', 'Future Commitment'.
      (For example, in Exercise Medicine:
      - Knowledge Mastery: Eva has a high interest and strength in biological sciences during high school, which will help her master relevant biological knowledge in exercise medicine. Additionally, her strong performance in biology suggests she has a foundational knowledge in this field. Therefore, Eva's knowledge mastery in exercise medicine may be rated high, scoring 4.
      - Interest Level: Eva has clearly indicated a preference for a career in fields related to exercise medicine, indicating a high level of interest in this major. Furthermore, her involvement in volleyball as a favorite extracurricular activity aligns with exercise medicine, suggesting a strong interest. Hence, Eva's interest level in exercise medicine may be rated high, scoring 5.
      - Practical Application Capability: Exercise medicine emphasizes the practical application of sports injuries and rehabilitation. Eva has expressed a desire in her career preferences to work in sports rehabilitation, indicating a high demand and willingness to apply practical skills. Her involvement in volleyball, drama, and basketball likely develops some practical skills in sports rehabilitation. Therefore, Eva's practical application capability in exercise medicine may be rated high, scoring 4.
      - Innovative Capability: The field of exercise medicine requires continuous exploration of new treatment methods and rehabilitation technologies. Although innovation is not the primary characteristic in this field, Eva's interest in literature during high school may contribute to her innovative potential. Therefore, Eva's innovative capability in exercise medicine may be rated moderately, scoring 3.
      - Future Commitment: Eva has expressed interest in pursuing a career in exercise medicine and sports rehabilitation, indicating a high level of commitment to this field. Her family's financial support may provide resources and opportunities for learning and practice. Consequently, Eva's future commitment to exercise medicine may be rated high, scoring 4.
      Considering Eva's interests across different subjects and the evaluation of these five dimensions, recommended majors include exercise medicine, rehabilitation science, and biology. In these fields, Eva demonstrates a strong interest and alignment. She has good knowledge mastery and interest in biology, and exhibits high demand and willingness in practical application and future commitment. For innovative capability, Eva may need further development. It is suggested that Eva consider her interests and overall capabilities when choosing a major, and have a clear understanding of her future career planning to make the most suitable decision for herself.)`

      let Highschool_activities = `You are now a seasoned university counselor. Based on the style, content, and format of the paragraphs below, plan college application activities for the high school student whose target majors are: '''${major_list}'''. The activity planning framework includes: Activities within one week (visits, lectures), within one month (summer school, reading, small research projects, Coursera courses), within one year (research, internships, volunteer work), and background enhancement planning (focused on research and open-ended project-based learning, utilizing free and paid resources available).

      Title: Activities Within One Week
      For Kinesiology:
      Organize a small seminar on kinesiology within the school. Invite sports enthusiasts, fitness instructors, and students from related majors. You could invite a professor or expert in kinesiology to give a lecture on popular topics such as the relationship between exercise and health, and emerging training methods. This unique activity will showcase your organizational skills and leadership, providing valuable learning opportunities for your peers.
      
      Title: Activities Within One Month
      For Kinesiology:
      Participate in a science outreach event on an online platform. Create short videos or write blog posts introducing interesting scientific experiments or exercise principles. This activity will help spread your kinesiology knowledge to a broader audience while also honing your scientific communication skills. You can also invite other researchers or professors to collaborate, creating an engaging and insightful series on science outreach.
      
      Title: Activities Within One Year
      For Kinesiology:
      Organize a large-scale kinesiology experiment activity. Collaborate to set up a temporary fitness testing center, inviting students and community residents to participate. You could design various test projects such as cardiovascular function tests, muscle strength tests, and provide personalized health advice. This activity will help you develop project management, teamwork, and data analysis skills, while also serving the community and promoting health awareness.

      Title: Background Enhancement Planning
      For Kinesiology:
      Consider planning an innovative "Kinesiology Exhibition." Utilize virtual reality technology to create an immersive exhibition environment where visitors can experience different types of exercise and their effects on the body. You could collaborate with designers, programmers, and medical experts to create an engaging and educational exhibition that showcases the charm of kinesiology.
      
      Title: Activities Within One Week
      For Biology:
      Initiate an ecological exploration activity within the school. Invite classmates to visit a nearby nature reserve or outdoor area for a biodiversity survey. Lead them in observing different types of plants and animals, documenting their distribution and behaviors. This activity will help cultivate field observation skills and enhance awareness of ecological systems among participants.
      
      Title: Activities Within One Month
      For Biology:
      Launch a "Biological Story Collection Project." Invite people, including elders, farmers, and fishermen, to share their experiences and traditional knowledge related to interactions with nature. You could interview them, document these interesting biological observations and legends, and then compile them into books, blogs, or short films. This project will help preserve local biological culture and promote the value of biological science.
      
      Title: Activities Within One Year
      For Biology:
      Initiate a "Urban Ecological Restoration Project." Collaborate with classmates to choose a degraded ecological environment within the campus or community, such as vacant lots or polluted areas, and design and implement an ecological restoration plan. You could plant adaptive plants, introduce natural predators, and monitor environmental changes. This project will develop project management and environmental protection skills, while contributing to the improvement of urban ecology.
      
      Title: Background Enhancement Planning
      For Biology:
      Consider participating in a "Biological Culture Exchange Program." You could apply to visit other countries or regions to collaborate with local biologists, folk artists, and community leaders to learn about their biological cultural traditions. You could learn about local field observation methods, herbal medicine, traditional stories, etc., to expand your biological science perspective. Combine these experiences with your professional knowledge to create unique research or projects.

      Title: Activities Within One Week
      For Physical Therapy:
      Organize a "Rehabilitation Exercise Experience Day" within one week. Invite community residents, especially those with sports injuries or chronic diseases, to participate in a relaxed outdoor activity. Design a series of simple rehabilitation exercises, such as stretching, balance training, and light aerobic exercises. This activity will help participants experience the positive effects of physical therapy and enhance their health awareness.
      
      Title: Activities Within One Month
      For Physical Therapy:
      Initiate a "Rehabilitation Science Pop-Up Book Creation Project." Collaborate with art students to create an engaging pop-up book that introduces the basic principles and methods of rehabilitation therapy. Choose some common rehabilitation cases to present scientific knowledge in creative stories and illustrations. This pop-up book could be used in children's hospitals, rehabilitation centers, etc., to help patients and families understand rehabilitation therapy.
      
      Title: Activities Within One Year
      For Physical Therapy:
      Collaborate to develop a "Virtual Rehabilitation Laboratory." Utilize virtual reality technology to create a virtual environment simulating various rehabilitation training scenarios. Users can experience different types of exercise, balance, and rehabilitation training through VR headsets, while receiving professional guidance in the virtual environment. This project will combine technology and rehabilitation practice, providing innovative rehabilitation experiences for patients.
      
      Title: Background Enhancement Planning
      For Physical Therapy:
      In addition to participating in regular internships and research activities, consider founding a "Community Rehabilitation Support Group." You can regularly organize sessions to share rehabilitation knowledge and provide advice and guidance to community residents. You could also collaborate with community sports clubs to provide customized rehabilitation training programs. This support group will deepen your understanding of patient needs while enhancing your rehabilitation counseling and communication skills.
      `

      // Correspondence_college_recommendations

       chatCompletion = await openai.chat.completions.create({
        messages: [{ role: 'user', content: Correspondence_college_recommendations}],
        model: 'gpt-3.5-turbo',
    });
    const generated_Correspondence_college_recommendations = chatCompletion.choices[0].message.content;
    
   // Correspondence_Courses
   chatCompletion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: Correspondence_Courses }],
    model: 'gpt-3.5-turbo',
});
    const generated_Correspondence_Courses = chatCompletion.choices[0].message.content;

   // Major_development_history
  
   chatCompletion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: Major_development_history}],
    model: 'gpt-3.5-turbo',
});
    const generated_Major_development_history =chatCompletion.choices[0].message.content;
   

    // Cutting_edge_field
    chatCompletion = await openai.chat.completions.create({
      messages: [{ role: 'user', content:  Cutting_edge_field}],
      model: 'gpt-3.5-turbo',
  });
    const generated_Cutting_edge_field = chatCompletion.choices[0].message.content;
    
   // Visualization_p1
   chatCompletion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: Visualization_p1}],
    model: 'gpt-3.5-turbo',
});
    const generated_visualization_score1 = chatCompletion.choices[0].message.content;
   

    chatCompletion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: Visualization_p2}],
      model: 'gpt-3.5-turbo',
  });
    const generated_visualization_score2 = chatCompletion.choices[0].message.content;

    chatCompletion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: Visualization_p3}],
      model: 'gpt-3.5-turbo',
  });
    const generated_visualization_score3 = chatCompletion.choices[0].message.content;

    //Highschool_activities
  
    chatCompletion = await openai.chat.completions.create({
      messages: [{ role: 'user', content: Highschool_activities}],
      model: 'gpt-3.5-turbo',
  });
    const generated_Highschool_activities =chatCompletion.choices[0].message.content;

    let generated_content: string[] = [];
    if (generated_summary) generated_content.push(generated_summary);
    if (generated_major_prompt_two) generated_content.push(generated_major_prompt_two);
    if (major_list) generated_content.push(major_list);
    if (generated_major_prompt_three) generated_content.push(generated_major_prompt_three);
    if (generated_potential_major) generated_content.push(generated_potential_major);
    if (generated_Correspondence_college_recommendations) generated_content.push(generated_Correspondence_college_recommendations);
    if (generated_Correspondence_Courses) generated_content.push(generated_Correspondence_Courses);
    if (generated_Major_development_history) generated_content.push(generated_Major_development_history);
    if (generated_Cutting_edge_field) generated_content.push(generated_Cutting_edge_field);
    if (generated_visualization_score1 ) generated_content.push(generated_visualization_score1 );
    if (generated_visualization_score2) generated_content.push(generated_visualization_score2);
    if (generated_visualization_score3) generated_content.push(generated_visualization_score3);
    if (generated_Highschool_activities) generated_content.push(generated_Highschool_activities);

    const newReport = await prisma.report.create({
      data: {
        user_id: user?.id || 0,
        field1: generated_content[0],
        field2: generated_content[1],
        field3: generated_content[2],
        field4: generated_content[3],
        field5: generated_content[4],
        field6: generated_content[5],
        field7: generated_content[6],
        field8: generated_content[7],
        field9: generated_content[8],
        field10: generated_content[9],
        field11: generated_content[10],
        field12: generated_content[11],
        field13: generated_content[12],
      },
    });
    
    console.log('New report created:', newReport);
    const userAnswers = await prisma.answer.findMany({
      where: {
        user_id: user?.id
      }
    });

    // Set file_id to 1 for each answer
     await Promise.all(userAnswers.map(async (answer) => {
      return prisma.answer.update({
        where: { answer_id: answer.answer_id },
        data: { file_id: 1 }
      });
    }));
    let generated_content2: { [key: string]: string } = {};
    if (generated_summary) generated_content2["generated_summary"] = generated_summary;
    if (generated_major_prompt_two) generated_content2["generated_major_prompt_two"] = generated_major_prompt_two;
    if (major_list) generated_content2["major_list"] = major_list;
    if (generated_major_prompt_three) generated_content2["generated_major_prompt_three"] = generated_major_prompt_three;
    if (generated_potential_major) generated_content2["generated_potential_major"] = generated_potential_major;
    if (generated_Correspondence_college_recommendations) generated_content2["generated_Correspondence_college_recommendations"] = generated_Correspondence_college_recommendations;
    if (generated_Correspondence_Courses) generated_content2["generated_Correspondence_Courses"] = generated_Correspondence_Courses;
    if (generated_Major_development_history) generated_content2["generated_Major_development_history"] = generated_Major_development_history;
    if (generated_Cutting_edge_field) generated_content2["generated_Cutting_edge_field"] = generated_Cutting_edge_field;
    if (generated_visualization_score1) generated_content2["generated_visualization_score1"] = generated_visualization_score1;
    if (generated_visualization_score2) generated_content2["generated_visualization_score2"] = generated_visualization_score2;
    if (generated_visualization_score3) generated_content2["generated_visualization_score3"] = generated_visualization_score3;
    if (generated_Highschool_activities) generated_content2["generated_Highschool_activities"] = generated_Highschool_activities;
    
    return NextResponse.json( generated_content2);

    
    } catch (error) {
        console.error('Error processing request:', error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}