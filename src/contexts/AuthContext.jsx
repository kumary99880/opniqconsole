import axios from 'axios';
import React, { createContext, useState, useEffect, useContext } from 'react';

// Create the AuthContext
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [loggedIn, setLoggedIn] = useState(localStorage.getItem('loggedIn'));

    const [user, setUser] = useState(null);
    const [hospitalStatus, setHospitalStatus] = useState(null);


    useEffect(() => {
        if (loggedIn) {
            getUserInfo()
        }
    }, []);


    const getUserInfo = async () => {
        try {
            const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/user-info', {
                headers: {
                    Authorization: 'Bearer ' + localStorage.getItem('token')
                }
            })
            const jsonRes = response.data
            console.log(jsonRes)
            if (jsonRes.success) {
                setUser(jsonRes.data)

                
            }
        } catch (error) {
            console.log(error)
        }
    }

    const login = (token, uid, user) => {
        setUser(user)

        setLoggedIn(true)
        localStorage.setItem('loggedIn', true)
        localStorage.setItem('token', token)
        localStorage.setItem('uid', uid)
        getUserInfo()
    }

    const logout = () => {
        setLoggedIn(false)
        setUser(null)
        setHospitalStatus(null);

        localStorage.clear()
    }

    return (
        <AuthContext.Provider value={{ loggedIn, login, user, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};



const useAuth = () => {
    const context = useContext(AuthContext)

    if (context == undefined) {

    }

    return context;
}


export default useAuth