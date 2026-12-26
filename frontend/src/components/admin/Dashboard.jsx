import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import Navbar from '../shared/Navbar'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { setCompanies } from '@/redux/companySlice'
import { APPLICATION_API_END_POINT, COMPANY_API_END_POINT, JOB_API_END_POINT } from '@/utils/constant'

const get = (url) => axios.get(url, { withCredentials: true }).then(res => res.data);
const card = 'rounded-xl border border-gray-200 bg-white shadow-sm';
const badge = { pending: 'bg-yellow-100 text-yellow-800', accepted: 'bg-green-100 text-green-800', rejected: 'bg-red-100 text-red-700' };

const Dashboard = () => {
    const [companies, setList] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [companyId, setCompanyId] = useState(null);
    const [jobId, setJobId] = useState(null);
    const [applicants, setApplicants] = useState(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        Promise.all([get(`${COMPANY_API_END_POINT}/get`), get(`${JOB_API_END_POINT}/getadminjobs`)])
            .then(([c, j]) => {
                setList(c.companies);
                setJobs(j.jobs);
                dispatch(setCompanies(c.companies));
            })
            .catch(() => toast.error('Could not load the dashboard. Please refresh.'))
            .finally(() => setLoading(false));
    }, [dispatch]);

    useEffect(() => {
        setApplicants(null);
        if (!jobId) return;
        let active = true; // ignore a slow reply for a role that is no longer selected
        get(`${APPLICATION_API_END_POINT}/${jobId}/applicants`)
            .then(data => active && setApplicants(data.job.applications))
            .catch(() => active && toast.error('Could not load applicants.'));
        return () => { active = false };
    }, [jobId]);

    const rolesOf = (id) => jobs.filter(job => job.company?._id === id);
    const count = (list) => list.reduce((sum, job) => sum + (job.applications?.length || 0), 0);

    const shownCompanies = companies
        .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => count(rolesOf(b._id)) - count(rolesOf(a._id)));
    const company = companies.find(c => c._id === companyId) || shownCompanies[0];
    const roles = company ? rolesOf(company._id) : [];
    const shownRoles = roles.filter(job => filter === 'all' || (filter === 'applied') === (job.applications.length > 0));

    const setStatus = async (id, status) => {
        try {
            await axios.post(`${APPLICATION_API_END_POINT}/status/${id}/update`, { status }, { withCredentials: true });
            setApplicants(list => list?.map(a => a._id === id ? { ...a, status } : a));
            toast.success(`Candidate ${status}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not update the status.');
        }
    }

    const deleteCompany = async () => {
        if (!window.confirm(`Delete ${company.name}? This cannot be undone.`)) return;
        try {
            await axios.delete(`${COMPANY_API_END_POINT}/delete/${company._id}`, { withCredentials: true });
            const rest = companies.filter(c => c._id !== company._id);
            setList(rest);
            dispatch(setCompanies(rest));
            setCompanyId(null);
            toast.success('Company deleted');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Delete failed.');
        }
    }

    const selectCompany = (id) => { setCompanyId(id); setJobId(null); }

    const stats = [
        ['Companies', companies.length],
        ['Open roles', jobs.length],
        ['Applications', count(jobs)],
        ['Roles with applicants', jobs.filter(j => j.applications.length).length]
    ];

    return (
        <div className='min-h-screen bg-gray-50'>
            <Navbar />
            <main className='max-w-7xl mx-auto px-4 py-6'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <h1 className='text-2xl font-bold'>Recruiter Dashboard</h1>
                    <div className='flex gap-2'>
                        <Button variant='outline' onClick={() => navigate('/admin/companies/create')}>New Company</Button>
                        <Button className='bg-[#6A38C2] hover:bg-[#5b30a6]' onClick={() => navigate('/admin/jobs/create')}>Post a Role</Button>
                    </div>
                </div>

                <div className='grid grid-cols-2 md:grid-cols-4 gap-3 my-4'>
                    {stats.map(([label, value]) => (
                        <div key={label} className={`${card} p-4`}>
                            <p className='text-sm text-gray-500'>{label}</p>
                            <p className='text-3xl font-bold text-[#6A38C2]'>{loading ? '–' : value}</p>
                        </div>
                    ))}
                </div>

                <div className='grid md:grid-cols-[260px_1fr_1.2fr] gap-3 items-start'>
                    <section className={`${card} p-3 max-h-[70vh] overflow-y-auto`}>
                        <Input placeholder='Search companies' value={search} onChange={e => { setSearch(e.target.value); selectCompany(null); }} />
                        {shownCompanies.map(c => (
                            <button key={c._id} onClick={() => selectCompany(c._id)} className={`mt-2 flex w-full items-center gap-3 rounded-lg p-2 text-left ${company?._id === c._id ? 'bg-purple-100' : 'hover:bg-gray-100'}`}>
                                <span className='flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white font-semibold text-[#6A38C2]'>
                                    {c.logo ? <img src={c.logo} alt='' className='h-6 w-6 object-contain' /> : c.name.charAt(0).toUpperCase()}
                                </span>
                                <span>
                                    <span className='block font-medium'>{c.name}</span>
                                    <span className='block text-xs text-gray-500'>{rolesOf(c._id).length} roles · {count(rolesOf(c._id))} applications</span>
                                </span>
                            </button>
                        ))}
                        {!loading && shownCompanies.length === 0 && <p className='p-4 text-center text-sm text-gray-500'>No companies found</p>}
                    </section>

                    <section className={`${card} p-4 max-h-[70vh] overflow-y-auto`}>
                        <div className='flex items-center justify-between'>
                            <h2 className='font-bold'>{company?.name || 'Roles'}</h2>
                            {company && (
                                <div className='flex gap-2'>
                                    <Button variant='outline' size='sm' onClick={() => navigate(`/admin/companies/${company._id}`)}>Edit</Button>
                                    {!loading && roles.length === 0 && <Button variant='outline' size='sm' className='text-red-600' onClick={deleteCompany}>Delete</Button>}
                                </div>
                            )}
                        </div>
                        <div className='my-3 flex gap-2'>
                            {[['all', 'All'], ['applied', 'Has applicants'], ['none', 'No applicants']].map(([key, label]) => (
                                <button key={key} onClick={() => { setFilter(key); setJobId(null); }} className={`rounded-full border px-3 py-1 text-xs ${filter === key ? 'bg-[#6A38C2] text-white' : 'bg-white'}`}>{label}</button>
                            ))}
                        </div>
                        {shownRoles.map(job => (
                            <button key={job._id} onClick={() => setJobId(job._id)} className={`mb-2 w-full rounded-lg border p-3 text-left ${jobId === job._id ? 'border-[#6A38C2] bg-purple-50' : 'hover:bg-gray-50'}`}>
                                <span className='block font-medium'>{job.title}</span>
                                <span className='block text-xs text-gray-500'>{job.location} · {job.salary} LPA · {job.applications.length} applicant(s)</span>
                            </button>
                        ))}
                        {!loading && shownRoles.length === 0 && <p className='py-6 text-center text-sm text-gray-500'>No roles here</p>}
                    </section>

                    <section className={`${card} p-4 max-h-[70vh] overflow-y-auto`}>
                        <h2 className='font-bold mb-3'>Applicants</h2>
                        {!jobId && <p className='py-10 text-center text-sm text-gray-500'>Select a role to review its candidates</p>}
                        {jobId && !applicants && <p className='text-sm text-gray-500'>Loading...</p>}
                        {applicants?.length === 0 && <p className='py-10 text-center text-sm text-gray-500'>No one has applied yet</p>}
                        {applicants?.map(({ _id, applicant, status }) => (
                            <div key={_id} className='mb-3 rounded-lg border p-3'>
                                <div className='flex items-center justify-between'>
                                    <p className='font-medium'>{applicant?.fullname || 'Deleted user'}</p>
                                    <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${badge[status]}`}>{status}</span>
                                </div>
                                <p className='text-sm text-gray-500 break-all'>{applicant?.email} · {applicant?.phoneNumber}</p>
                                {applicant?.profile?.skills?.length > 0 && <p className='text-sm mt-1'>{applicant.profile.skills.join(', ')}</p>}
                                <div className='mt-2 flex items-center justify-between gap-2'>
                                    {applicant?.profile?.resume
                                        ? <a href={applicant.profile.resume} target='_blank' rel='noreferrer' className='text-sm text-blue-600 underline'>Resume</a>
                                        : <span className='text-sm text-gray-400'>No resume</span>}
                                    <div className='flex gap-2'>
                                        <Button size='sm' variant='outline' onClick={() => setStatus(_id, 'accepted')}>Accept</Button>
                                        <Button size='sm' variant='outline' className='text-red-600' onClick={() => setStatus(_id, 'rejected')}>Reject</Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Dashboard