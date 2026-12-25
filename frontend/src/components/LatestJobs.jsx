import React from 'react'
import LatestJobCards from './LatestJobCards';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const LatestJobs = () => {
    const { allJobs } = useSelector(store => store.job);
    const { user } = useSelector(store => store.auth);

    return (
        <div className='max-w-7xl mx-auto my-20'>
            <h1 className='text-4xl font-bold'><span className='text-[#6A38C2]'>Latest & Top </span> Job Openings</h1>
            <div className='grid grid-cols-3 gap-4 my-5'>
                {
                    !user ? (
                        <span className='col-span-3'>
                            <Link to='/login' className='text-[#6A38C2] font-medium underline'>Log in</Link> to view jobs
                        </span>
                    ) : allJobs.length <= 0 ? (
                        <span>No Job Available</span>
                    ) : (
                        allJobs.slice(0, 6).map((job) => <LatestJobCards key={job._id} job={job} />)
                    )
                }
            </div>
        </div>
    )
}

export default LatestJobs