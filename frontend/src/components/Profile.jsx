import React, { useState } from 'react'
import Navbar from './shared/Navbar'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Button } from './ui/button'
import { Camera, Contact, Loader2, Mail, Pen } from 'lucide-react'
import { Badge } from './ui/badge'
import { Label } from './ui/label'
import AppliedJobTable from './AppliedJobTable'
import UpdateProfileDialog from './UpdateProfileDialog'
import { useDispatch, useSelector } from 'react-redux'
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'
import axios from 'axios'
import { toast } from 'sonner'
import { USER_API_END_POINT } from '@/utils/constant'
import { setUser } from '@/redux/authSlice'

const Profile = () => {
    useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const [uploading, setUploading] = useState(false);
    const { user } = useSelector(store => store.auth);
    const dispatch = useDispatch();
    const photo = user?.profile?.profilePhoto;

    const photoHandler = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
        if (file.size > 2 * 1024 * 1024) return toast.error("Photo must be under 2 MB");

        const formData = new FormData();
        formData.append("file", file);
        try {
            setUploading(true);
            const res = await axios.post(`${USER_API_END_POINT}/profile/update`, formData, { withCredentials: true });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success("Profile photo updated");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <Navbar />
            <div className='max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl my-5 p-8'>
                <div className='flex justify-between'>
                    <div className='flex items-center gap-4'>
                        <div className='flex flex-col items-center gap-2'>
                            <label className='relative cursor-pointer'>
                                <Avatar className="h-24 w-24">
                                    <AvatarImage src={photo} alt="profile" className="object-cover" />
                                    <AvatarFallback className="text-3xl">{user?.fullname?.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span className='absolute bottom-0 right-0 rounded-full border bg-white p-1.5'>
                                    {uploading ? <Loader2 className='h-4 w-4 animate-spin' /> : <Camera className='h-4 w-4' />}
                                </span>
                                <input type="file" accept="image/*" onChange={photoHandler} disabled={uploading} className='hidden' />
                            </label>
                            <span className='text-xs text-gray-500'>{photo ? "Change photo" : "Set photo"}</span>
                        </div>
                        <div>
                            <h1 className='font-medium text-xl'>{user?.fullname}</h1>
                            <p>{user?.profile?.bio}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} variant="outline"><Pen /></Button>
                </div>
                <div className='my-5'>
                    <div className='flex items-center gap-3 my-2'>
                        <Mail />
                        <span>{user?.email}</span>
                    </div>
                    <div className='flex items-center gap-3 my-2'>
                        <Contact />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>
                <div className='my-5'>
                    <h1>Skills</h1>
                    <div className='flex items-center gap-1'>
                        {
                            user?.profile?.skills?.length ? user.profile.skills.map((item, index) => <Badge key={index}>{item}</Badge>) : <span>NA</span>
                        }
                    </div>
                </div>
                <div className='grid w-full max-w-sm items-center gap-1.5'>
                    <Label className="text-md font-bold">Resume</Label>
                    {
                        user?.profile?.resume ? <a target='_blank' rel='noreferrer' href={user.profile.resume} className='text-blue-500 w-full hover:underline cursor-pointer'>{user.profile.resumeOriginalName}</a> : <span>NA</span>
                    }
                </div>
            </div>
            <div className='max-w-4xl mx-auto bg-white rounded-2xl'>
                <h1 className='font-bold text-lg my-5'>Applied Jobs</h1>
                <AppliedJobTable />
            </div>
            <UpdateProfileDialog open={open} setOpen={setOpen} />
        </div>
    )
}

export default Profile