import React from 'react';
import { usePlan } from '../context/PlanContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Checkbox from '../components/ui/Checkbox';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { ArrowRight, Wallet, TrendingUp } from 'lucide-react';

const PERIODS = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annual', label: 'Annual' },
];

const CHANNELS = [
    { id: 'linkedin', label: 'LinkedIn Ads' },
    { id: 'google', label: 'Google Ads' },
    { id: 'meta', label: 'Meta (FB/IG)' },
    { id: 'reddit', label: 'Reddit Ads' },
];

const COLORS = ['#6366F1', '#EC4899', '#8B5CF6', '#10B981'];

const getMonthsForPeriod = (period) => {
    if (period === 'quarterly') return 3;
    if (period === 'annual') return 12;
    return 1; // monthly
};

const Overview = () => {
    const { plan, updatePlan, updateChannelBudget, updateMonthlyBudget } = usePlan();
    const navigate = useNavigate();

    const handleChannelToggle = (channelId, isChecked) => {
        let newChannels = [...plan.channels];
        if (isChecked) {
            newChannels.push(channelId);
        } else {
            newChannels = newChannels.filter(c => c !== channelId);
        }
        updatePlan('channels', newChannels);

        if (isChecked) {
            const remainingChannels = newChannels.length;
            const budgetPerChannel = plan.totalBudget / remainingChannels;
            newChannels.forEach(c => updateChannelBudget(c, Math.floor(budgetPerChannel)));
        }
    };

    const handleBudgetChange = (e) => {
        const val = parseFloat(e.target.value) || 0;
        updatePlan('totalBudget', val);
        if (plan.channels.length > 0) {
            const budgetPerChannel = val / plan.channels.length;
            plan.channels.forEach(c => updateChannelBudget(c, Math.floor(budgetPerChannel)));
        }
    };

    const handlePercentageChange = (channelId, percentage) => {
        const percent = parseFloat(percentage) || 0;
        const clampedPercent = Math.min(100, Math.max(0, percent));
        const newBudget = Math.floor((plan.totalBudget * clampedPercent) / 100);
        updateChannelBudget(channelId, newBudget);
    };

    const getChannelPercentage = (channelId) => {
        if (plan.totalBudget === 0) return 0;
        return ((plan.channelBudgets[channelId] || 0) / plan.totalBudget * 100).toFixed(1);
    };

    const chartData = plan.channels.map(c => ({
        name: CHANNELS.find(ch => ch.id === c)?.label,
        value: plan.channelBudgets[c] || 0,
        id: c
    }));

    const numMonths = getMonthsForPeriod(plan.planningPeriod);
    const months = Array.from({ length: numMonths }, (_, i) => i);

    // Initialize monthly budgets if not set
    React.useEffect(() => {
        const currentTotal = Object.values(plan.monthlyBudgets).reduce((a, b) => a + b, 0);
        if (currentTotal === 0 && plan.totalBudget > 0) {
            const monthlyAmount = Math.floor(plan.totalBudget / numMonths);
            months.forEach(m => updateMonthlyBudget(m, monthlyAmount));
        }
    }, [plan.planningPeriod, numMonths]);

    const monthlyChartData = months.map(m => {
        const monthBudget = plan.monthlyBudgets[m] || 0;
        const data = { name: `Month ${m + 1}`, total: monthBudget };
        plan.channels.forEach(c => {
            const share = getChannelPercentage(c) / 100;
            data[c] = Math.floor(monthBudget * share);
        });
        return data;
    });

    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Start Your Planning</h2>
                            <p className="text-gray-500 max-w-md">
                                Define your industry, set your budget, and choose your channels to generate a comprehensive media plan.
                            </p>
                        </div>
                        <div className="p-3 rounded-xl bg-primary/20 text-primary">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <Select
                            label="Planning Period"
                            options={PERIODS}
                            value={plan.planningPeriod}
                            onChange={(e) => updatePlan('planningPeriod', e.target.value)}
                        />
                        <Input
                            label="Total Budget ($)"
                            type="number"
                            placeholder="e.g. 50000"
                            value={plan.totalBudget}
                            onChange={handleBudgetChange}
                        />
                    </div>
                </Card>

                <Card className="flex flex-col justify-center items-center text-center p-8">
                    <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-4 shadow-neon">
                        <Wallet className="text-primary" size={32} />
                    </div>
                    <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Total Budget</p>
                    <p className="text-4xl font-bold text-gray-900 mt-2 tracking-tight">
                        ${plan.totalBudget.toLocaleString()}
                    </p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Channel Selection */}
                <Card title="Channel Selection" subtitle="Choose platforms for your media mix.">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {CHANNELS.map((channel) => (
                            <Checkbox
                                key={channel.id}
                                label={channel.label}
                                checked={plan.channels.includes(channel.id)}
                                onChange={(checked) => handleChannelToggle(channel.id, checked)}
                            />
                        ))}
                    </div>
                </Card>

                {/* Distribution Chart */}
                {plan.channels.length > 0 ? (
                    <Card title="Budget Distribution" subtitle="Estimated allocation.">
                        <div className="flex items-center gap-8 h-64">
                            <div className="flex-1 h-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                            itemStyle={{ color: '#111827' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="w-64 space-y-3">
                                {chartData.map((entry, index) => (
                                    <div key={index} className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                            <p className="text-sm font-medium text-gray-900 truncate flex-1">{entry.name}</p>
                                        </div>
                                        <div className="flex items-center gap-2 ml-5">
                                            <div className="flex items-center gap-1 flex-1">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    step="0.1"
                                                    value={getChannelPercentage(entry.id)}
                                                    onChange={(e) => handlePercentageChange(entry.id, e.target.value)}
                                                    className="w-16 px-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-900 focus:outline-none focus:border-primary/50 transition-colors"
                                                />
                                                <span className="text-xs text-gray-500">%</span>
                                            </div>
                                            <p className="text-xs text-gray-500">${entry.value.toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <Button onClick={() => navigate('/linkedin')} className="w-full sm:w-auto">
                                Next Step: LinkedIn <ArrowRight size={16} />
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <Card className="flex items-center justify-center text-center p-12 border-dashed border-2 border-gray-200">
                        <div className="text-gray-500">
                            <p>Select channels to see budget distribution</p>
                        </div>
                    </Card>
                )}
            </div>

            {/* Monthly Budget Breakdown */}
            {plan.channels.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Monthly Budget Breakdown" subtitle={`Edit budget for each month of the ${PERIODS.find(p => p.value === plan.planningPeriod)?.label} period.`}>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 rounded-tl-lg">Month</th>
                                        <th className="px-6 py-4">Total Budget</th>
                                        {plan.channels.map(c => (
                                            <th key={c} className="px-6 py-4">{CHANNELS.find(ch => ch.id === c)?.label}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {months.map((m) => (
                                        <tr key={m} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">Month {m + 1}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    value={plan.monthlyBudgets[m] || 0}
                                                    onChange={(e) => updateMonthlyBudget(m, parseFloat(e.target.value) || 0)}
                                                    className="w-24 px-2 py-1 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-primary/50 transition-colors"
                                                />
                                            </td>
                                            {plan.channels.map(c => (
                                                <td key={c} className="px-6 py-4 text-gray-500">
                                                    ${Math.floor((plan.monthlyBudgets[m] || 0) * (getChannelPercentage(c) / 100)).toLocaleString()}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                    <tr className="bg-gray-100 font-bold">
                                        <td className="px-6 py-4 text-gray-900">TOTAL</td>
                                        <td className="px-6 py-4 text-gray-900">${plan.totalBudget.toLocaleString()}</td>
                                        {plan.channels.map(c => (
                                            <td key={c} className="px-6 py-4 text-gray-900">
                                                ${(plan.channelBudgets[c] || 0).toLocaleString()}
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <Card title="Monthly Budget Distribution" subtitle="Visual breakdown by channel per month.">
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                                    <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                        cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                    />
                                    <Legend />
                                    {plan.channels.map((c, index) => (
                                        <Bar key={c} dataKey={c} name={CHANNELS.find(ch => ch.id === c)?.label} stackId="a" fill={COLORS[index % COLORS.length]} radius={[0, 0, 0, 0]} barSize={40} />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default Overview;
