import React, { useState, FC } from 'react';
import { Radio, RadioGroup } from "rizzui";
import axios from "axios";
import { useSession } from "next-auth/react";
import { apiService } from '@/api.axios/api';
import { surveyState } from "@/app/lib/store/features/profile-slicer/ProfileSlicer";
import {useAppDispatch, useAppSelector} from "@/app/lib/hook/storeHooks";

interface OptionsProps {
    option_id: number;
    option_text: string;
    question_id?: number;
    isChecked: boolean
}

interface AnswerProps {
    answer_text: string;
    answer_id: number;
    question_id: number;
    user_id: number;
}

interface QueProps {
    question_id: number;
    question_text: string;
    answer_type: string;
    related_topic_id: number;
    options: OptionsProps[]; // Array of OptionProps
    answers: AnswerProps[]; // Array of AnswerProps
}

interface RadioTypeProps {
    data: QueProps,
    style?: string
}

const RadioType: FC<RadioTypeProps> = ({ data, style }) => {
    const { data: session, status } = useSession();
    const [getCurrent, setGetCurrent] = useState("")

    return (
        <div className={style === 'matrix' ? 'flex' : ''}>

                {data?.options?.map((el, index: number) => (
                    <div className='flex mt-4' key={el.option_id}>
                        <div className="flex flex-col ">
                            <Radio

                                onChange={event => setGetCurrent(event.target.value)}
                                label={el.option_text}
                                value={el.option_text}
                            />
                        </div>
                    </div>
                ))}

        </div>
    );
};

export default RadioType;
