import React, { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import FilterCard from './FilterCard'
import Job from './Job';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import useGetAllJobs from '@/hooks/useGetAllJobs';

const JOBS_PER_PAGE = 9;

const Jobs = () => {
    useGetAllJobs();
    const { allJobs, searchedQuery } = useSelector(store => store.job);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const matches = (job, text) => {
        const query = text.trim().toLowerCase();
        return [job.title, job.description, job.location, job.company?.name]
            .some((field) => field?.toLowerCase().includes(query));
    };

    const filterJobs = allJobs.filter((job) => matches(job, searchedQuery) && matches(job, search));
    const totalPages = Math.max(1, Math.ceil(filterJobs.length / JOBS_PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * JOBS_PER_PAGE;
    const pageJobs = filterJobs.slice(start, start + JOBS_PER_PAGE);

    // go back to page 1 when the search or filter changes
    useEffect(() => {
        setPage(1);
    }, [search, searchedQuery]);

    const goToPage = (number) => {
        setPage(number);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div>
            <Navbar />
            <div className='max-w-7xl mx-auto mt-5'>
                <div className='flex gap-5'>
                    <div className='w-1/5'>
                        <FilterCard />
                    </div>

                    <div className='flex-1 pb-10'>
                        <div className='relative mb-4'>
                            <Search className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                            <Input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by title, company or location"
                                className="pl-9"
                            />
                        </div>

                        {
                            filterJobs.length === 0 ? <span>Job not found</span> : (
                                <div className='grid grid-cols-3 gap-4'>
                                    {
                                        pageJobs.map((job) => (
                                            <motion.div
                                                initial={{ opacity: 0, x: 100 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ duration: 0.3 }}
                                                key={job._id}>
                                                <Job job={job} />
                                            </motion.div>
                                        ))
                                    }
                                </div>
                            )
                        }

                        {totalPages > 1 && (
                            <div className='flex justify-center items-center gap-2 mt-8'>
                                <Button variant="outline" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>Previous</Button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                                    <Button
                                        key={number}
                                        variant={number === currentPage ? "default" : "outline"}
                                        onClick={() => goToPage(number)}>
                                        {number}
                                    </Button>
                                ))}
                                <Button variant="outline" disabled={currentPage === totalPages} onClick={() => goToPage(currentPage + 1)}>Next</Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Jobs