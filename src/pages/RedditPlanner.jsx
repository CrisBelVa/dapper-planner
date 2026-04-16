import React, { useState, useEffect } from 'react';
import { usePlan } from '../context/PlanContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EditableTable from '../components/ui/EditableTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Target, TrendingUp } from 'lucide-react';

const PERIODS = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annual', label: 'Annual' },
];

const STAGES = ['TOFU', 'MOFU', 'BOFU'];

const DEFAULT_BENCHMARKS = {
    cpm: 8.50,
    ctr: 0.45,
    cpc: 1.10,
    convRate: 1.8,
    frequency: 1.5
};

const AUDIENCE_SIZE_COLUMNS = [
    { key: 'role', label: 'Role', type: 'text', placeholder: 'e.g. Gamers' },
    { key: 'country', label: 'Country', type: 'text', placeholder: 'e.g. USA' },
    { key: 'audience', label: 'Audience', type: 'text', placeholder: 'e.g. Subreddit r/gaming' },
    { key: 'size', label: 'Audience Size', type: 'number' },
    { key: 'budget', label: 'Est. Budget', type: 'number', format: 'currency', readOnly: true },
];

const AD_FORMAT_COLUMNS = [
    { key: 'stage', label: 'Funnel Stage', type: 'select', options: ['TOFU', 'MOFU', 'BOFU'].map(s => ({ value: s, label: s })) },
    { key: 'format', label: 'Ad Format', type: 'text', placeholder: 'e.g. Promoted Post' },
    { key: 'theme', label: 'Theme', type: 'text', placeholder: 'e.g. Community Engagement' },
    { key: 'percentage', label: '% Budget', type: 'number', step: '0.1', min: '0', max: '100' },
    { key: 'budget', label: 'Total Budget', type: 'number', format: 'currency', readOnly: true },
];

const CAMPAIGN_COLUMNS = [
    { key: 'group', label: 'Campaign Group', type: 'text' },
    { key: 'campaign', label: 'Campaign', type: 'text' },
    { key: 'audience', label: 'Audience', type: 'text' },
    { key: 'country', label: 'Country', type: 'text' },
    { key: 'format', label: 'Ad Format', type: 'text' },
    { key: 'theme', label: 'Theme', type: 'text' },
    { key: 'totalBudget', label: 'Total Budget', type: 'number', format: 'currency' },
    { key: 'dailyBudget', label: 'Daily Budget', type: 'number', format: 'currency' },
];

const RedditPlanner = () => {
    const { plan, updatePlan } = usePlan();
    const [localData, setLocalData] = useState(() => ({
        period: plan.redditData?.period || 'monthly',
        budgetSplit: plan.redditData?.budgetSplit || { TOFU: 30, MOFU: 50, BOFU: 20 },
        benchmarks: plan.redditData?.benchmarks || { ...DEFAULT_BENCHMARKS },
        audienceSizeTable: plan.redditData?.audienceSizeTable || [],
        adFormatTable: plan.redditData?.adFormatTable || [],
        campaignsTable: plan.redditData?.campaignsTable || [],
    }));

    useEffect(() => {
        updatePlan('redditData', localData);
    }, [localData]);

    const budget = plan.channelBudgets.reddit || 0;

    // Calculate derived data for Audience Table
    const totalAudienceSize = localData.audienceSizeTable.reduce((sum, row) => sum + (parseFloat(row.size) || 0), 0);

    const derivedAudienceData = localData.audienceSizeTable.map(row => {
        const size = parseFloat(row.size) || 0;
        const share = totalAudienceSize > 0 ? size / totalAudienceSize : 0;
        return {
            ...row,
            budget: Math.floor(budget * share)
        };
    });

    // Calculate derived data for Ad Format Table
    const derivedAdFormatData = localData.adFormatTable.map(row => {
        const percentage = parseFloat(row.percentage) || 0;
        return {
            ...row,
            budget: Math.floor(budget * (percentage / 100))
        };
    });

    const handleSplitChange = (stage, value) => {
        setLocalData(prev => ({
            ...prev,
            budgetSplit: { ...prev.budgetSplit, [stage]: parseInt(value) || 0 }
        }));
    };

    const handleBenchmarkChange = (kpi, value) => {
        setLocalData(prev => ({
            ...prev,
            benchmarks: { ...prev.benchmarks, [kpi]: parseFloat(value) || 0 }
        }));
    };

    const updateTable = (tableKey, newData) => {
        setLocalData(prev => ({ ...prev, [tableKey]: newData }));
    };

    const calculateMetrics = (stage) => {
        const stageBudget = (budget * (localData.budgetSplit[stage] / 100));
        const impressions = (stageBudget / localData.benchmarks.cpm) * 1000;
        const clicks = impressions * (localData.benchmarks.ctr / 100);
        const conversions = clicks * (localData.benchmarks.convRate / 100);

        return {
            stage,
            budget: stageBudget,
            impressions,
            clicks,
            conversions
        };
    };

    const funnelData = STAGES.map(stage => calculateMetrics(stage));

    const totalMetrics = funnelData.reduce((acc, curr) => ({
        impressions: acc.impressions + curr.impressions,
        clicks: acc.clicks + curr.clicks,
        conversions: acc.conversions + curr.conversions
    }), { impressions: 0, clicks: 0, conversions: 0 });

    // Period Projections
    const getPeriodMultiplier = (current, target) => {
        if (current === target) return 1;
        if (current === 'monthly') return target === 'quarterly' ? 3 : 12;
        if (current === 'quarterly') return target === 'monthly' ? 1 / 3 : 4;
        if (current === 'annual') return target === 'monthly' ? 1 / 12 : 1 / 4;
        return 1;
    };

    const periodProjections = [
        { period: 'Monthly', multiplier: getPeriodMultiplier(plan.planningPeriod, 'monthly') },
        { period: 'Quarterly', multiplier: getPeriodMultiplier(plan.planningPeriod, 'quarterly') },
        { period: 'Annual', multiplier: getPeriodMultiplier(plan.planningPeriod, 'annual') },
    ].map(p => ({
        period: p.period,
        spend: budget * p.multiplier,
        impressions: totalMetrics.impressions * p.multiplier,
        clicks: totalMetrics.clicks * p.multiplier,
        conversions: totalMetrics.conversions * p.multiplier,
    }));

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column: Controls */}
            <div className="xl:col-span-1 space-y-6">
                <Card title="Configuration" subtitle="Set your planning parameters.">
                    <div className="space-y-4">
                        <Select
                            label="Planning Period"
                            options={PERIODS}
                            value={localData.period}
                            onChange={(e) => setLocalData({ ...localData, period: e.target.value })}
                        />
                    </div>
                </Card>

                <Card title="Budget Split (%)" subtitle="Allocate across funnel stages.">
                    <div className="space-y-6">
                        {STAGES.map(stage => (
                            <div key={stage}>
                                <div className="flex justify-between text-sm mb-2">
                                    <label className="font-medium text-gray-900">{stage}</label>
                                    <span className="text-primary font-bold">{localData.budgetSplit[stage]}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={localData.budgetSplit[stage]}
                                    onChange={(e) => handleSplitChange(stage, e.target.value)}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                />
                            </div>
                        ))}
                        <div className="pt-2 border-t border-gray-200 flex justify-between text-sm">
                            <span className="text-gray-500">Total Allocation</span>
                            <span className={Object.values(localData.budgetSplit).reduce((a, b) => a + b, 0) === 100 ? "text-green-500" : "text-red-500"}>
                                {Object.values(localData.budgetSplit).reduce((a, b) => a + b, 0)}%
                            </span>
                        </div>
                    </div>
                </Card>

                <Card title="KPI Benchmarks" subtitle="Adjust performance assumptions.">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="CPM ($)"
                            type="number"
                            value={localData.benchmarks.cpm}
                            onChange={(e) => handleBenchmarkChange('cpm', e.target.value)}
                        />
                        <Input
                            label="CTR (%)"
                            type="number"
                            step="0.01"
                            value={localData.benchmarks.ctr}
                            onChange={(e) => handleBenchmarkChange('ctr', e.target.value)}
                        />
                        <Input
                            label="CPC ($)"
                            type="number"
                            value={localData.benchmarks.cpc}
                            onChange={(e) => handleBenchmarkChange('cpc', e.target.value)}
                        />
                        <Input
                            label="Conv. Rate (%)"
                            type="number"
                            step="0.01"
                            value={localData.benchmarks.convRate}
                            onChange={(e) => handleBenchmarkChange('convRate', e.target.value)}
                        />
                    </div>
                </Card>
            </div>

            {/* Right Column: Visualization */}
            <div className="xl:col-span-2 space-y-6">
                {/* Top Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Users size={64} />
                        </div>
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Impressions</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{Math.round(totalMetrics.impressions).toLocaleString()}</p>
                        <div className="mt-2 text-xs text-green-400 flex items-center gap-1">
                            <TrendingUp size={12} />
                            <span>Based on CPM ${localData.benchmarks.cpm}</span>
                        </div>
                    </Card>
                    <Card className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Target size={64} />
                        </div>
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Clicks</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{Math.round(totalMetrics.clicks).toLocaleString()}</p>
                        <div className="mt-2 text-xs text-primary flex items-center gap-1">
                            <span>CTR {localData.benchmarks.ctr}%</span>
                        </div>
                    </Card>
                    <Card className="relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <TrendingUp size={64} />
                        </div>
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Conversions</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{Math.round(totalMetrics.conversions).toLocaleString()}</p>
                        <div className="mt-2 text-xs text-accent flex items-center gap-1">
                            <span>CR {localData.benchmarks.convRate}%</span>
                        </div>
                    </Card>
                </div>

                {/* Main Chart */}
                <Card title="Funnel Forecast" subtitle="Projected performance by stage." className="h-[500px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={funnelData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis
                                dataKey="stage"
                                stroke="#9CA3AF"
                                tick={{ fill: '#9CA3AF' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#9CA3AF"
                                tick={{ fill: '#9CA3AF' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="impressions" name="Impressions" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={40} />
                            <Bar dataKey="clicks" name="Clicks" fill="#EC4899" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Detailed Planning Tables */}
            <div className="xl:col-span-3 space-y-6">
                <Card title="Audience Planning" subtitle="Define your target audiences and their sizes. Budget is calculated by share of voice.">
                    <EditableTable
                        columns={AUDIENCE_SIZE_COLUMNS}
                        data={derivedAudienceData}
                        onDataChange={(data) => updateTable('audienceSizeTable', data)}
                    />
                </Card>

                <Card title="Stage of the funnel and Ad format" subtitle="Budget distribution by ad format and funnel stage.">
                    <EditableTable
                        columns={AD_FORMAT_COLUMNS}
                        data={derivedAdFormatData}
                        onDataChange={(data) => updateTable('adFormatTable', data)}
                    />
                </Card>

                <Card title="Campaign Configuration" subtitle="Detailed campaign setup and budget settings.">
                    <EditableTable
                        columns={CAMPAIGN_COLUMNS}
                        data={localData.campaignsTable}
                        onDataChange={(data) => updateTable('campaignsTable', data)}
                        addButtonText="Add Campaign"
                    />
                </Card>

                <Card title="Period Projections" subtitle="Estimated performance across timeframes.">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase bg-gray-100">
                                <tr>
                                    <th className="px-6 py-4 rounded-tl-lg">Period</th>
                                    <th className="px-6 py-4">Spend</th>
                                    <th className="px-6 py-4">Impressions</th>
                                    <th className="px-6 py-4">Clicks</th>
                                    <th className="px-6 py-4 rounded-tr-lg">Conversions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {periodProjections.map((row) => (
                                    <tr key={row.period} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">{row.period}</td>
                                        <td className="px-6 py-4">${Math.round(row.spend).toLocaleString()}</td>
                                        <td className="px-6 py-4">{Math.round(row.impressions).toLocaleString()}</td>
                                        <td className="px-6 py-4">{Math.round(row.clicks).toLocaleString()}</td>
                                        <td className="px-6 py-4">{Math.round(row.conversions).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default RedditPlanner;
