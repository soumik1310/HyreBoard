import React, { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { RadioGroup } from '../ui/radio-group'
import { Button } from '../ui/button'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useDispatch, useSelector } from 'react-redux'
import { setLoading, setUser } from '@/redux/authSlice'
import { Loader2 } from 'lucide-react'

const validate = ({ email, password, role }) => {
    const errors = {};
    if (!email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = "Enter a valid email address";
    if (!password) errors.password = "Password is required";
    if (!role) errors.role = "Select Student or Recruiter";
    return errors;
}

const Login = () => {
    const [input, setInput] = useState({ email: "", password: "", role: "" });
    const [errors, setErrors] = useState({});
    const { loading, user } = useSelector(store => store.auth);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    }

    const fillDemo = (role) => {
        const email = role === "recruiter" ? "demo.recruiter@gmail.com" : "demo@gmail.com";
        setInput({ email, password: "demo@1234", role });
        setErrors({});
    }

    const submitHandler = async (e) => {
        e.preventDefault();
        const found = validate(input);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        try {
            dispatch(setLoading(true));
            const res = await axios.post(`${USER_API_END_POINT}/login`, { ...input, email: input.email.trim() }, {
                headers: { "Content-Type": "application/json" },
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                navigate("/");
                toast.success(res.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Cannot reach the server. Please try again.");
        } finally {
            dispatch(setLoading(false));
        }
    }

    useEffect(() => {
        if (user) navigate("/");
    }, [])

    return (
        <div>
            <Navbar />
            <div className='flex items-center justify-center max-w-7xl mx-auto'>
                <form onSubmit={submitHandler} noValidate className='w-1/2 border border-gray-200 rounded-md p-4 my-10'>
                    <h1 className='font-bold text-xl mb-5'>Login</h1>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                        <Button type="button" variant="outline" onClick={() => fillDemo("student")}>Demo student</Button>
                        <Button type="button" variant="outline" onClick={() => fillDemo("recruiter")}>Demo recruiter</Button>
                    </div>
                    <div className='my-2'>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={input.email}
                            onChange={changeEventHandler}
                            placeholder="Enter your email"
                        />
                        {errors.email && <p className='text-sm text-red-600 mt-1'>{errors.email}</p>}
                    </div>

                    <div className='my-2'>
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            name="password"
                            value={input.password}
                            onChange={changeEventHandler}
                            placeholder="Enter your password"
                        />
                        {errors.password && <p className='text-sm text-red-600 mt-1'>{errors.password}</p>}
                    </div>

                    <RadioGroup className="flex items-center gap-4 mt-5">
                        {["student", "recruiter"].map((role) => (
                            <label key={role} className="flex items-center gap-2 cursor-pointer text-sm font-medium capitalize">
                                <input
                                    type="radio"
                                    name="role"
                                    value={role}
                                    checked={input.role === role}
                                    onChange={changeEventHandler}
                                />
                                {role}
                            </label>
                        ))}
                    </RadioGroup>
                    {errors.role && <p className='text-sm text-red-600 mt-1'>{errors.role}</p>}

                    {
                        loading
                            ? <Button disabled className="w-full my-4"><Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait</Button>
                            : <Button type="submit" className="w-full my-4">Login</Button>
                    }
                    <span className='text-sm'>Don't have an account? <Link to="/signup" className='text-blue-600'>Signup</Link></span>
                </form>
            </div>
        </div>
    )
}

export default Login