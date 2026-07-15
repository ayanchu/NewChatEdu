'use client';

import React, {useEffect, useState} from 'react';
import ProfileHeader from "@/app/[locale]/shared/profile-header/profile-header";
import ProfileBody from "@/app/[locale]/shared/profile-body/profile-body";
import axios from "axios";
import {apiService} from "@/api.axios/api";

const ProfilePage = () => {
    const user = {
        name: 'Ayana',
        email: 'Ayana@mail.com'
    }
    const [report, setReport] = useState([])
    useEffect(() => {
        try {
            const get = async () => {
                const res = await axios.get(`${apiService?.defaults?.baseURL}/api/report`)
                console.log(res)
            }
            get()
        }catch (e) {
            console.log(e)
        }
    }, []);
    return (
        <div>
            <ProfileHeader {...user}/>
            <ProfileBody/>
        </div>
    );
};

export default ProfilePage;