import React, { useState } from 'react'
import Navbar from '../shared/Navbar'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { useSelector } from 'react-redux'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import axios from 'axios'
import { JOB_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const JOB_TYPES = ["Full Time", "Part Time", "Internship", "Contract"];

const validate = (v) => {
    const errors = {};
    const number = (value) => String(value).trim() === "" ? NaN : Number(value);
    if (v.title.trim().length < 3) errors.title = "At least 3 characters";
    if (v.description.trim().length < 20) errors.description = "At least 20 characters";
    if (!v.requirements.split(",").some(r => r.trim())) errors.requirements = "Add at least one, separated by commas";
    if (!(number(v.salary) > 0 && number(v.salary) <= 500)) errors.salary = "Enter LPA between 1 and 500";
    if (v.location.trim().length < 2) errors.location = "Location is required";
    if (!v.jobType) errors.jobType = "Choose a job type";
    const exp = number(v.experience);
    if (!(Number.isInteger(exp) && exp >= 0 && exp <= 40)) errors.experience = "Whole years, 0 to 40";
    const pos = number(v.position);
    if (!(Number.isInteger(pos) && pos >= 1 && pos <= 1000)) errors.position = "Whole number, 1 to 1000";
    if (!v.companyId) errors.companyId = "Select a company";
    return errors;
}

const fields = [
    ["title", "Title"], ["description", "Description"], ["requirements", "Requirements (comma separated)"],
    ["salary", "Salary (LPA)", "number"], ["location", "Location"], ["jobType", "Job Type"],
    ["experience", "Experience (years)", "number"], ["position", "No. of Positions", "number"]
];

const PostJob = () => {
    const [input, setInput] = useState({
        title: "",
        description: "",
        requirements: "",
        salary: "",
        location: "",
        jobType: "",
        experience: "",
        position: "",
        companyId: ""
    });
    const [loading, setLoading]= useState(false);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const { companies } = useSelector(store => store.company);
    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const selectChangeHandler = (companyId) => {
        setInput({ ...input, companyId });
        setErrors({ ...errors, companyId: "" });
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        const found = validate(input);
        setErrors(found);
        if (Object.keys(found).length > 0) return;
        try {
            setLoading(true);
            const res = await axios.post(`${JOB_API_END_POINT}/post`, input,{
                headers:{
                    'Content-Type':'application/json'
                },
                withCredentials:true
            });
            if(res.data.success){
                toast.success(res.data.message);
                navigate("/admin/jobs");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not post the job. Please try again.");
        } finally{
            setLoading(false);
        }
    }

    return (
        <div>
            <Navbar />
            <div className='flex items-center justify-center my-5'>
                <form onSubmit={submitHandler} noValidate className='w-full max-w-2xl mx-4 p-8 border border-gray-200 shadow-lg rounded-md'>
                    <h1 className='font-bold text-xl mb-4'>Post a New Job</h1>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                        {fields.map(([name, label, type = "text"]) => (
                            <div key={name}>
                                <Label htmlFor={name}>{label}</Label>
                                {name === "jobType" ? (
                                    <select id={name} name={name} value={input.jobType} onChange={changeEventHandler} className='my-1 h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm'>
                                        <option value="">Select job type</option>
                                        {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                ) : (
                                    <Input id={name} type={type} name={name} value={input[name]} onChange={changeEventHandler} className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1" />
                                )}
                                {errors[name] && <p className='text-sm text-red-600'>{errors[name]}</p>}
                            </div>
                        ))}
                        {companies.length > 0 && (
                            <div>
                                <Label>Company</Label>
                                <Select onValueChange={selectChangeHandler}>
                                    <SelectTrigger className="w-full my-1">
                                        <SelectValue placeholder="Select a Company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {companies.map((company) => <SelectItem key={company._id} value={company._id}>{company.name}</SelectItem>)}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.companyId && <p className='text-sm text-red-600'>{errors.companyId}</p>}
                            </div>
                        )}
                    </div>
                    {
                        loading ? <Button disabled className="w-full my-4"> <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait </Button> : <Button type="submit" className="w-full my-4">Post New Job</Button>
                    }
                    {
                        companies.length === 0 && <p className='text-xs text-red-600 font-bold text-center my-3'>*Please register a company first, before posting a jobs</p>
                    }
                </form>
            </div>
        </div>
    )
}

export default PostJob