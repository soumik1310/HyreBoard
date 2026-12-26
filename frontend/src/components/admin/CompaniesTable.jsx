import React, { useEffect, useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Edit2, Trash2 } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { toast } from 'sonner'
import { COMPANY_API_END_POINT } from '@/utils/constant'
import { setCompanies } from '@/redux/companySlice'
import { useNavigate } from 'react-router-dom'

const CompaniesTable = () => {
    const { companies, searchCompanyByText } = useSelector(store => store.company);
    const [filterCompany, setFilterCompany] = useState(companies);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const deleteHandler = async (company) => {
        if (!window.confirm(`Delete ${company.name}? This cannot be undone.`)) return;
        try {
            const res = await axios.delete(`${COMPANY_API_END_POINT}/delete/${company._id}`, { withCredentials: true });
            dispatch(setCompanies(companies.filter(item => item._id !== company._id)));
            toast.success(res.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || "Delete failed.");
        }
    }
    useEffect(()=>{
        const filteredCompany = companies.length >= 0 && companies.filter((company)=>{
            if(!searchCompanyByText){
                return true
            };
            return company?.name?.toLowerCase().includes(searchCompanyByText.toLowerCase());

        });
        setFilterCompany(filteredCompany);
    },[companies,searchCompanyByText])
    return (
        <div className='mt-4 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden'>
            <Table>
                <TableHeader className='bg-gray-50'>
                    <TableRow>
                        <TableHead className='pl-6'>Company ({filterCompany?.length || 0})</TableHead>
                        <TableHead>Added</TableHead>
                        <TableHead className="text-right pr-6">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filterCompany?.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className='py-10 text-center text-gray-500'>No companies found</TableCell>
                        </TableRow>
                    )}
                    {filterCompany?.map((company) => (
                        <TableRow key={company._id} className='hover:bg-purple-50/50'>
                            <TableCell className='py-3 pl-6'>
                                <div className='flex items-center gap-3'>
                                    <Avatar className='h-10 w-10 border border-gray-200'>
                                        <AvatarImage src={company.logo} className='object-contain p-1' />
                                        <AvatarFallback className='bg-purple-100 font-semibold text-[#6A38C2]'>
                                            {company.name?.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className='font-medium text-gray-900'>{company.name}</span>
                                </div>
                            </TableCell>
                            <TableCell className='py-3 text-gray-500'>
                                {new Date(company.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </TableCell>
                            <TableCell className='py-3 pr-6'>
                                <div className='flex justify-end gap-2'>
                                    <button type='button' aria-label={`Edit ${company.name}`} onClick={() => navigate(`/admin/companies/${company._id}`)} className='rounded-md border border-gray-200 p-2 hover:bg-gray-100'>
                                        <Edit2 className='h-4 w-4' />
                                    </button>
                                    <button type='button' aria-label={`Delete ${company.name}`} onClick={() => deleteHandler(company)} className='rounded-md border border-gray-200 p-2 text-red-600 hover:bg-red-50'>
                                        <Trash2 className='h-4 w-4' />
                                    </button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

export default CompaniesTable