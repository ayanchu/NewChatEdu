import React, {FC, useState} from 'react';
import { Checkbox, Input, RadioGroup } from "rizzui";
import RadioType from "@/app/[locale]/shared/radio/radio-type";
import axios from "axios";
import { useSession } from "next-auth/react";
import { apiService } from '@/api.axios/api';
import {useAppDispatch, useAppSelector} from "@/app/lib/hook/storeHooks";
import {surveyState} from "@/app/lib/store/features/profile-slicer/ProfileSlicer";

interface AnswerProps {
    answer_text: string,
    answer_id: number,
    question_id: number,
    user_id: number
}

interface OptionsProps {
    option_id: number,
    option_text: string,
    question_id: number,
    isChecked: boolean
}

interface QueProps {
    question_id: number,
    question_text: string,
    answer_type: string,
    related_topic_id: number,
    answers: AnswerProps[],
    options: OptionsProps[]
}

interface Data {
    el: QueProps
}

const ProfileSurvay: FC<Data> = ({ el }) => {
    const { data: session, status } = useSession();

    const [value, setValue] = useState('');


        return (
        <div>
            <p className='text-2xl text-black m-[5px_0px]'>{el.question_text}</p>
            {el.answer_type === 'text_input' && (
                <>
                    <Input/>
                </>
            )}
            {(el.answer_type === 'single_choice' || el.answer_type === 'matrix') && (
                <>
                    <RadioGroup
                    value={value}
                    setValue={setValue}

                    >

                        <RadioType data={el} />
                    </RadioGroup>
                </>

            )}
            {el.answer_type === 'multiple_choice' && (
                <>
                    {el.options?.map((prop, index) => (
                        <div key={index} className='flex items-center'>
                            <Checkbox
                                className='m-2'
                            />
                            <label> {prop.option_text}</label>
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default ProfileSurvay;
