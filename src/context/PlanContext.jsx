import React, { createContext, useContext, useState } from 'react';

const PlanContext = createContext();

export const usePlan = () => {
    const context = useContext(PlanContext);
    if (!context) {
        throw new Error('usePlan must be used within a PlanProvider');
    }
    return context;
};

export const PlanProvider = ({ children }) => {
    const [plan, setPlan] = useState({
        industry: '',
        planningPeriod: 'monthly',
        totalBudget: 0,
        monthlyBudgets: {}, // { 0: 5000, 1: 5000 }
        channels: [], // ['linkedin', 'google', 'meta', 'reddit']
        channelBudgets: {
            linkedin: 0,
            google: 0,
            meta: 0,
            reddit: 0,
        },
        // Specific platform data will go here
        linkedinData: {
            audienceSizeTable: [],
            audienceBudgetTable: [],
            adFormatTable: [],
            campaignsTable: [],
        },
        googleData: {},
        metaData: {},
        redditData: {},
    });

    const updatePlan = (key, value) => {
        setPlan((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const updateChannelBudget = (channel, amount) => {
        setPlan((prev) => ({
            ...prev,
            channelBudgets: {
                ...prev.channelBudgets,
                [channel]: amount,
            },
        }));
    };

    const updateMonthlyBudget = (monthIndex, amount) => {
        setPlan((prev) => {
            const newMonthlyBudgets = { ...prev.monthlyBudgets, [monthIndex]: amount };
            const newTotalBudget = Object.values(newMonthlyBudgets).reduce((a, b) => a + b, 0);

            // Recalculate channel budgets based on new total
            const newChannelBudgets = {};
            if (prev.channels.length > 0) {
                const budgetPerChannel = newTotalBudget / prev.channels.length;
                prev.channels.forEach(c => newChannelBudgets[c] = Math.floor(budgetPerChannel));
            }

            return {
                ...prev,
                totalBudget: newTotalBudget,
                monthlyBudgets: newMonthlyBudgets,
                channelBudgets: { ...prev.channelBudgets, ...newChannelBudgets }
            };
        });
    };

    return (
        <PlanContext.Provider value={{ plan, updatePlan, updateChannelBudget, updateMonthlyBudget }}>
            {children}
        </PlanContext.Provider>
    );
};
