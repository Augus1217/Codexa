import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useSelector, useDispatch } from 'react-redux'
import BASE_URL from '../../Pages/auth/baseURL'
import { setGoals, addGoal } from '../../utils/goalSlice'
import GoalsHeader from './GoalsHeader'
import GoalsThirdHeader from './GoalsThirdHeader'
import ShowingGoals from './ShowingGoals'
import AdvancedFilter from '../../components/ui/AdvancedFilter'

const Goal = () => {
    const dispatch = useDispatch();
    const goals = useSelector(store => store.goals.goals || []);
    const isFetched = useSelector(store => store.goals.isFetched);
    const [loading, setLoading] = useState(!isFetched);
    const [searchQuery, setSearchQuery] = useState('');
    const [primaryFilter, setPrimaryFilter] = useState('All Goals');
    const [viewMode, setViewMode] = useState('grid');

    const [selectedStatus, setSelectedStatus] = useState('All');
    const [selectedPriority, setSelectedPriority] = useState('All');

    const [searchParams, setSearchParams] = useSearchParams();
    const [initialGoalName, setInitialGoalName] = useState("");
    const [initialOpenModal, setInitialOpenModal] = useState(false);

    useEffect(() => {
        const action = searchParams.get('action');
        const title = searchParams.get('title');
        
        if (action === 'create-goal' && title) {
            window.history.replaceState(null, '', window.location.pathname);
            setSearchParams({}, { replace: true });
            const autoCreateGoal = async () => {
                try {
                    const res = await axios.post(`${BASE_URL}/goals`, { 
                        name: title, 
                        description: "Auto-created by Shastra AI",
                        targetDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0], // Next week
                        priority: 'Low',
                        category: '',
                        status: 'Not Started',
                        tags: []
                    }, { withCredentials: true });
                    dispatch(addGoal(res.data));
                } catch (err) {
                    console.error("Failed to auto-create goal", err);
                    setInitialOpenModal(true);
                    setInitialGoalName(title);
                }
            };
            autoCreateGoal();
        } else if (action === 'create-goal') {
            window.history.replaceState(null, '', window.location.pathname);
            setInitialOpenModal(true);
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams, dispatch]);

    const fetchGoals = async () => {
        try {
            const res = await axios.get(`${BASE_URL}/goals`, { withCredentials: true });
            dispatch(setGoals(res.data));
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch goals", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isFetched) {
            fetchGoals();
        } else {
            setLoading(false);
        }
    }, [isFetched]);

    const filteredGoals = goals.filter(goal => {
        if (searchQuery && !goal.name.toLowerCase().includes(searchQuery.toLowerCase()) && !goal.description.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }

        if (selectedStatus !== 'All' && goal.status !== selectedStatus) return false;
        if (selectedPriority !== 'All' && goal.priority !== selectedPriority) return false;

        const isArchived = goal.isArchived === true;
        if (primaryFilter === 'Archived' && !isArchived) return false;
        if (primaryFilter !== 'Archived' && isArchived) return false;

        return true;
    });

    const handleGoalAdded = (newGoal) => {
        dispatch(addGoal(newGoal));
    };

    return (
        <div className='min-h-full bg-theme-bg-primary relative overflow-x-hidden px-5 sm:px-4 md:px-8 py-5 md:py-10 flex flex-col text-theme-text-primary font-poppins selection:bg-theme-text-primary/20'>
            <div className="relative z-10 max-w-[1600px] w-full mx-auto flex flex-col h-full">
                <GoalsHeader
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    primaryFilter={primaryFilter}
                    setPrimaryFilter={setPrimaryFilter}
                />
                <div className='w-full h-[1px] bg-gradient-to-r from-transparent via-[#212121] to-transparent my-4'></div>
                <GoalsThirdHeader 
                    count={filteredGoals.length} 
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    filterComponent={
                        <AdvancedFilter
                            config={[
                                {
                                    id: 'view',
                                    label: 'View',
                                    options: [
                                        { value: 'All Goals', label: 'All Goals' },
                                        { value: 'My Goals', label: 'My Goals' },
                                        { value: 'Archived', label: 'Archived' }
                                    ]
                                },
                                {
                                    id: 'status',
                                    label: 'Status',
                                    options: [
                                        { value: 'All', label: 'Any Status' },
                                        { value: 'Completed', label: 'Completed' },
                                        { value: 'In Progress', label: 'In Progress' },
                                        { value: 'On Track', label: 'On Track' },
                                        { value: 'At Risk', label: 'At Risk' },
                                        { value: 'Not Started', label: 'Not Started' },
                                        { value: 'On Hold', label: 'On Hold' }
                                    ]
                                },
                                {
                                    id: 'priority',
                                    label: 'Priority',
                                    options: [
                                        { value: 'All', label: 'Any Priority' },
                                        { value: 'Critical', label: 'Critical' },
                                        { value: 'High', label: 'High' },
                                        { value: 'Medium', label: 'Medium' },
                                        { value: 'Low', label: 'Low' }
                                    ]
                                }
                            ]}
                            value={{ view: primaryFilter, status: selectedStatus, priority: selectedPriority }}
                            onChange={(val) => {
                                setPrimaryFilter(val.view);
                                setSelectedStatus(val.status);
                                setSelectedPriority(val.priority);
                            }}
                        />
                    }
                />
                <ShowingGoals
                    goals={filteredGoals}
                    loading={loading}
                    onGoalAdded={handleGoalAdded}
                    viewMode={viewMode}
                    initialOpenModal={initialOpenModal}
                    initialGoalName={initialGoalName}
                    onModalClose={() => setInitialOpenModal(false)}
                />
            </div>
        </div>
    )
}

export default Goal