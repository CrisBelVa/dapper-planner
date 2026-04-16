import React from 'react';
import { usePlan } from '../context/PlanContext';
import Card from '../components/ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { DollarSign, TrendingUp, MousePointer, Target } from 'lucide-react';

const COLORS = ['#6366F1', '#EC4899', '#8B5CF6', '#10B981'];

const Summary = () => {
    const { plan } = usePlan();

    // Helper to get channel metrics
    const getChannelMetrics = (channelId) => {
        const budget = plan.channelBudgets[channelId] || 0;

        // Simplified estimation logic for summary
        // In a real app, this would aggregate from the specific planner data
        let cpm = 35;
        let ctr = 1.0;
        let convRate = 2.0;

        if (channelId === 'linkedin') {
            const data = plan.linkedinData || {};
            cpm = data.benchmarks?.cpm || 35;
            ctr = data.benchmarks?.ctr || 0.65;
            convRate = data.benchmarks?.convRate || 2.5;
        } else if (channelId === 'google') {
            // Average from google data if available, else default
            cpm = 25;
            ctr = 2.5;
            convRate = 3.0;
        } else if (channelId === 'reddit') {
            const data = plan.redditData || {};
            cpm = data.benchmarks?.cpm || 8.50;
            ctr = data.benchmarks?.ctr || 0.45;
            convRate = data.benchmarks?.convRate || 1.8;
        }

        const impressions = (budget / cpm) * 1000;
        const clicks = impressions * (ctr / 100);
        const conversions = clicks * (convRate / 100);
        const cpa = conversions > 0 ? budget / conversions : 0;

        return {
            id: channelId,
            name: channelId.charAt(0).toUpperCase() + channelId.slice(1),
            budget,
            impressions,
            clicks,
            conversions,
            cpa,
            ctr,
            cpc: clicks > 0 ? budget / clicks : 0
        };
    };

    const channelMetrics = plan.channels.map(getChannelMetrics);

    const totalBudget = channelMetrics.reduce((acc, curr) => acc + curr.budget, 0);
    const totalImpressions = channelMetrics.reduce((acc, curr) => acc + curr.impressions, 0);
    const totalClicks = channelMetrics.reduce((acc, curr) => acc + curr.clicks, 0);
    const totalConversions = channelMetrics.reduce((acc, curr) => acc + curr.conversions, 0);
    const blendedCPA = totalConversions > 0 ? totalBudget / totalConversions : 0;

    // Aggregate data for Funnel Chart
    const funnelData = [
        { name: 'TOFU', linkedin: 0, meta: 0, reddit: 0, google: 0 },
        { name: 'MOFU', linkedin: 0, meta: 0, reddit: 0, google: 0 },
        { name: 'BOFU', linkedin: 0, meta: 0, reddit: 0, google: 0 },
    ];

    const processPlatformData = (platform, data, tableKey) => {
        if (!data || !data[tableKey]) return;
        data[tableKey].forEach(row => {
            const stage = row.stage;
            const budget = parseFloat(row.budget) || 0;
            const stageIndex = funnelData.findIndex(f => f.name === stage);
            if (stageIndex !== -1) {
                funnelData[stageIndex][platform] += budget;
            }
        });
    };

    processPlatformData('linkedin', plan.linkedinData, 'adFormatTable');
    processPlatformData('meta', plan.metaData, 'adFormatTable');
    processPlatformData('reddit', plan.redditData, 'adFormatTable');

    // Google mapping
    if (plan.googleData?.campaignsTable) {
        plan.googleData.campaignsTable.forEach(row => {
            const budget = parseFloat(row.budget) || 0;
            let stage = 'BOFU'; // Default
            if (row.type === 'display') stage = 'TOFU';
            if (row.type === 'demandGen') stage = 'MOFU';

            const stageIndex = funnelData.findIndex(f => f.name === stage);
            if (stageIndex !== -1) {
                funnelData[stageIndex].google += budget;
            }
        });
    }

    return (
        <div className="space-y-8">
            {/* Top Level Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="flex flex-col justify-between h-32 bg-gradient-to-br from-primary/20 to-transparent border-primary/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Total Investment</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">${totalBudget.toLocaleString()}</p>
                        </div>
                        <div className="p-2 rounded-lg bg-primary/20 text-primary">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                        <div className="bg-primary h-full" style={{ width: '100%' }}></div>
                    </div>
                </Card>

                <Card className="flex flex-col justify-between h-32">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Total Impressions</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{(totalImpressions / 1000).toFixed(1)}k</p>
                        </div>
                        <div className="p-2 rounded-lg bg-gray-100 text-gray-900">
                            <TrendingUp size={20} />
                        </div>
                    </div>
                </Card>

                <Card className="flex flex-col justify-between h-32">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Total Conversions</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{Math.round(totalConversions).toLocaleString()}</p>
                        </div>
                        <div className="p-2 rounded-lg bg-gray-100 text-gray-900">
                            <Target size={20} />
                        </div>
                    </div>
                </Card>

                <Card className="flex flex-col justify-between h-32 bg-gradient-to-br from-accent/20 to-transparent border-accent/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">Blended CPA</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">${blendedCPA.toFixed(2)}</p>
                        </div>
                        <div className="p-2 rounded-lg bg-accent/20 text-accent">
                            <Target size={20} />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Budget Allocation Chart */}
                <Card title="Budget Allocation" className="lg:col-span-1 min-h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={channelMetrics}
                                cx="50%"
                                cy="50%"
                                innerRadius={80}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="budget"
                                stroke="none"
                            >
                                {channelMetrics.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                itemStyle={{ color: '#111827' }}
                            />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>

                {/* Performance Comparison Chart */}
                <Card title="Performance Comparison" className="lg:col-span-2 min-h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={channelMetrics} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis
                                dataKey="name"
                                stroke="#9CA3AF"
                                tick={{ fill: '#9CA3AF' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                yAxisId="left"
                                orientation="left"
                                stroke="#6366F1"
                                tick={{ fill: '#6366F1' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                stroke="#EC4899"
                                tick={{ fill: '#EC4899' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                            />
                            <Legend />
                            <Bar yAxisId="left" dataKey="clicks" name="Clicks" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={30} />
                            <Bar yAxisId="right" dataKey="conversions" name="Conversions" fill="#EC4899" radius={[4, 4, 0, 0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Funnel Breakdown Chart */}
            <Card title="Cross-Channel Funnel Investment" subtitle="Budget distribution by funnel stage across all platforms.">
                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={funnelData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '12px', color: '#111827' }}
                                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                formatter={(value) => [`$${value.toLocaleString()}`, undefined]}
                            />
                            <Legend />
                            <Bar dataKey="linkedin" name="LinkedIn" stackId="a" fill="#0A66C2" radius={[0, 0, 0, 0]} barSize={50} />
                            <Bar dataKey="meta" name="Meta" stackId="a" fill="#1877F2" radius={[0, 0, 0, 0]} barSize={50} />
                            <Bar dataKey="reddit" name="Reddit" stackId="a" fill="#FF4500" radius={[0, 0, 0, 0]} barSize={50} />
                            <Bar dataKey="google" name="Google" stackId="a" fill="#4285F4" radius={[4, 4, 0, 0]} barSize={50} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            {/* Detailed Table */}
            <Card title="Detailed Breakdown" className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 uppercase bg-gray-100">
                            <tr>
                                <th className="px-6 py-4 rounded-tl-lg">Platform</th>
                                <th className="px-6 py-4">Investment</th>
                                <th className="px-6 py-4">Impressions</th>
                                <th className="px-6 py-4">Clicks</th>
                                <th className="px-6 py-4">CTR</th>
                                <th className="px-6 py-4">CPC</th>
                                <th className="px-6 py-4">Conversions</th>
                                <th className="px-6 py-4 rounded-tr-lg">CPA</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {channelMetrics.map((metric) => (
                                <tr key={metric.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">{metric.name}</td>
                                    <td className="px-6 py-4">${metric.budget.toLocaleString()}</td>
                                    <td className="px-6 py-4">{Math.round(metric.impressions).toLocaleString()}</td>
                                    <td className="px-6 py-4">{Math.round(metric.clicks).toLocaleString()}</td>
                                    <td className="px-6 py-4">{metric.ctr.toFixed(2)}%</td>
                                    <td className="px-6 py-4">${metric.cpc.toFixed(2)}</td>
                                    <td className="px-6 py-4">{Math.round(metric.conversions).toLocaleString()}</td>
                                    <td className="px-6 py-4 font-bold text-primary">${metric.cpa.toFixed(2)}</td>
                                </tr>
                            ))}
                            <tr className="bg-gray-100 font-bold">
                                <td className="px-6 py-4 text-gray-900">TOTAL</td>
                                <td className="px-6 py-4 text-gray-900">${totalBudget.toLocaleString()}</td>
                                <td className="px-6 py-4 text-gray-900">{Math.round(totalImpressions).toLocaleString()}</td>
                                <td className="px-6 py-4 text-gray-900">{Math.round(totalClicks).toLocaleString()}</td>
                                <td className="px-6 py-4 text-gray-900">-</td>
                                <td className="px-6 py-4 text-gray-900">-</td>
                                <td className="px-6 py-4 text-gray-900">{Math.round(totalConversions).toLocaleString()}</td>
                                <td className="px-6 py-4 text-accent">${blendedCPA.toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default Summary;
