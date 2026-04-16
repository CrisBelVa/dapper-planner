import React, { useState, useEffect } from 'react';
import { usePlan } from '../context/PlanContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Checkbox from '../components/ui/Checkbox';
import EditableTable from '../components/ui/EditableTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Upload, FileText, Search, Monitor, Smartphone, Zap } from 'lucide-react';

const NETWORKS = [
    { id: 'search', label: 'Search', icon: Search },
    { id: 'display', label: 'Display', icon: Monitor },
    { id: 'demandGen', label: 'Demand Gen', icon: Smartphone },
    { id: 'pmax', label: 'Performance Max', icon: Zap },
];

const DEFAULT_BENCHMARKS = {
    search: { cpm: 40, ctr: 3.5, cpc: 2.5, convRate: 4.0 },
    display: { cpm: 5, ctr: 0.5, cpc: 0.6, convRate: 0.8 },
    demandGen: { cpm: 15, ctr: 1.2, cpc: 1.5, convRate: 1.5 },
    pmax: { cpm: 25, ctr: 2.0, cpc: 1.8, convRate: 2.5 },
};

const CAMPAIGN_COLUMNS = [
    { key: 'type', label: 'Campaign Type', type: 'select', options: NETWORKS.map(n => ({ value: n.id, label: n.label })) },
    { key: 'campaign', label: 'Campaign', type: 'text', placeholder: 'e.g. Q1 Brand Search' },
    { key: 'adgroup', label: 'Ad Group', type: 'text', placeholder: 'e.g. Brand Terms' },
    { key: 'target', label: 'Target', type: 'text', placeholder: 'e.g. USA, 25-45' },
    { key: 'budget', label: 'Total Budget', type: 'number', format: 'currency' },
];

const GoogleAdsPlanner = () => {
    const { plan, updatePlan } = usePlan();
    const [localData, setLocalData] = useState(() => ({
        networks: plan.googleData?.networks || ['search'],
        budgetSplit: plan.googleData?.budgetSplit || { search: 100, display: 0, demandGen: 0, pmax: 0 },
        benchmarks: plan.googleData?.benchmarks || { ...DEFAULT_BENCHMARKS },
        keywordsFile: plan.googleData?.keywordsFile || null,
        campaignsTable: plan.googleData?.campaignsTable || [],
    }));

    useEffect(() => {
        updatePlan('googleData', localData);
    }, [localData]);

    const budget = plan.channelBudgets.google || 0;

    const handleNetworkToggle = (networkId, isChecked) => {
        let newNetworks = [...localData.networks];
        if (isChecked) {
            newNetworks.push(networkId);
        } else {
            newNetworks = newNetworks.filter(n => n !== networkId);
        }

        // Redistribute budget evenly
        const split = {};
        const share = Math.floor(100 / newNetworks.length);
        NETWORKS.forEach(n => split[n.id] = 0);
        newNetworks.forEach(n => split[n] = share);

        setLocalData(prev => ({
            ...prev,
            networks: newNetworks,
            budgetSplit: split
        }));
    };

    const handleSplitChange = (networkId, value) => {
        setLocalData(prev => ({
            ...prev,
            budgetSplit: { ...prev.budgetSplit, [networkId]: parseInt(value) || 0 }
        }));
    };

    const handleBenchmarkChange = (networkId, kpi, value) => {
        setLocalData(prev => ({
            ...prev,
            benchmarks: {
                ...prev.benchmarks,
                [networkId]: {
                    ...prev.benchmarks[networkId],
                    [kpi]: parseFloat(value) || 0
                }
            }
        }));
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLocalData(prev => ({ ...prev, keywordsFile: file.name }));
        }
    };

    const updateTable = (tableKey, newData) => {
        setLocalData(prev => ({ ...prev, [tableKey]: newData }));
    };

    // Calculations
    const calculateMetrics = (networkId) => {
        const networkBudget = (budget * (localData.budgetSplit[networkId] / 100));
        const benchmarks = localData.benchmarks[networkId];

        const impressions = (networkBudget / benchmarks.cpm) * 1000;
        const clicks = impressions * (benchmarks.ctr / 100);
        const conversions = clicks * (benchmarks.convRate / 100);

        return {
            network: NETWORKS.find(n => n.id === networkId)?.label,
            budget: networkBudget,
            impressions,
            clicks,
            conversions
        };
    };

    const chartData = localData.networks.map(n => calculateMetrics(n));

    const totalMetrics = chartData.reduce((acc, curr) => ({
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
            {/* Left Column: Settings */}
            <div className="xl:col-span-1 space-y-6">
                <div className="flex justify-between items-center xl:hidden">
                    <h2 className="text-2xl font-bold">Google Ads Planner</h2>
                    <div className="text-right">
                        <p className="text-sm text-muted">Allocated Budget</p>
                        <p className="text-xl font-bold text-primary">${budget.toLocaleString()}</p>
                    </div>
                </div>

                <Card title="Networks & Formats" subtitle="Select campaign types.">
                    <div className="space-y-3">
                        {NETWORKS.map(network => (
                            <Checkbox
                                key={network.id}
                                label={network.label}
                                checked={localData.networks.includes(network.id)}
                                onChange={(checked) => handleNetworkToggle(network.id, checked)}
                            />
                        ))}
                    </div>
                </Card>

                <Card title="Budget Allocation (%)" subtitle="Distribute spend across networks.">
                    <div className="space-y-6">
                        {localData.networks.map(networkId => (
                            <div key={networkId}>
                                <div className="flex justify-between text-sm mb-2">
                                    <label className="font-medium text-gray-900">{NETWORKS.find(n => n.id === networkId)?.label}</label>
                                    <span className="text-primary font-bold">{localData.budgetSplit[networkId]}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={localData.budgetSplit[networkId]}
                                    onChange={(e) => handleSplitChange(networkId, e.target.value)}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                />
                            </div>
                        ))}
                        {localData.networks.length === 0 && (
                            <p className="text-sm text-muted text-center py-4">Select networks to allocate budget.</p>
                        )}
                    </div>
                </Card>

                <Card title="KPI Benchmarks" subtitle="Adjust performance assumptions per network.">
                    <div className="space-y-6">
                        {localData.networks.map(networkId => (
                            <div key={networkId} className="space-y-3">
                                <h4 className="text-sm font-semibold text-white border-b border-gray-200 pb-1">
                                    {NETWORKS.find(n => n.id === networkId)?.label}
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <Input
                                        label="CPM ($)"
                                        type="number"
                                        value={localData.benchmarks[networkId].cpm}
                                        onChange={(e) => handleBenchmarkChange(networkId, 'cpm', e.target.value)}
                                        className="text-xs"
                                    />
                                    <Input
                                        label="CTR (%)"
                                        type="number"
                                        step="0.01"
                                        value={localData.benchmarks[networkId].ctr}
                                        onChange={(e) => handleBenchmarkChange(networkId, 'ctr', e.target.value)}
                                        className="text-xs"
                                    />
                                    <Input
                                        label="CPC ($)"
                                        type="number"
                                        value={localData.benchmarks[networkId].cpc}
                                        onChange={(e) => handleBenchmarkChange(networkId, 'cpc', e.target.value)}
                                        className="text-xs"
                                    />
                                    <Input
                                        label="Conv. Rate (%)"
                                        type="number"
                                        step="0.01"
                                        value={localData.benchmarks[networkId].convRate}
                                        onChange={(e) => handleBenchmarkChange(networkId, 'convRate', e.target.value)}
                                        className="text-xs"
                                    />
                                </div>
                            </div>
                        ))}
                        {localData.networks.length === 0 && (
                            <p className="text-sm text-muted text-center py-4">Select networks to configure benchmarks.</p>
                        )}
                    </div>
                </Card>

                <Card title="Keyword Analysis" subtitle="Upload CSV to analyze volume.">
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-primary/50 hover:bg-gray-50 transition-all cursor-pointer group">
                        <input type="file" id="csv-upload" className="hidden" onChange={handleFileUpload} accept=".csv,.xlsx" />
                        <label htmlFor="csv-upload" className="cursor-pointer flex flex-col items-center gap-3">
                            {localData.keywordsFile ? (
                                <>
                                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-gray-900 block">{localData.keywordsFile}</span>
                                        <span className="text-xs text-muted">Click to replace</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 group-hover:text-primary group-hover:border-primary/50 transition-colors">
                                        <Upload size={24} />
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-gray-900 block">Upload Keywords CSV</span>
                                        <span className="text-xs text-muted">Analyze search volume & bids</span>
                                    </div>
                                </>
                            )}
                        </label>
                    </div>
                </Card>
            </div>

            {/* Right Column: Visualization */}
            <div className="xl:col-span-2 space-y-6">
                <div className="hidden xl:flex justify-between items-center mb-2">
                    <h2 className="text-lg font-semibold text-gray-900">Performance Forecast</h2>
                    <div className="text-right">
                        <p className="text-sm text-muted">Allocated Budget</p>
                        <p className="text-2xl font-bold text-primary">${budget.toLocaleString()}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="text-center py-8 bg-gradient-to-br from-gray-50 to-white">
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Impressions</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2 tracking-tight">{Math.round(totalMetrics.impressions).toLocaleString()}</p>
                    </Card>
                    <Card className="text-center py-8 bg-gradient-to-br from-gray-50 to-white">
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Clicks</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2 tracking-tight">{Math.round(totalMetrics.clicks).toLocaleString()}</p>
                    </Card>
                    <Card className="text-center py-8 bg-gradient-to-br from-gray-50 to-white">
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Est. Conversions</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2 tracking-tight">{Math.round(totalMetrics.conversions).toLocaleString()}</p>
                    </Card>
                </div>

                <Card className="h-[450px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis
                                dataKey="network"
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
                            <Bar dataKey="clicks" name="Clicks" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={40} />
                            <Bar dataKey="conversions" name="Conversions" fill="#EC4899" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Detailed Planning Tables */}
            <div className="xl:col-span-3 space-y-6">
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

export default GoogleAdsPlanner;
