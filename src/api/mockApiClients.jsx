const mockApiClient = {
    // --- Authentication ---
    register: async (username, password) => {
        console.log('Mock API call: POST /auth/register', { username, password });
        return { success: true, message: 'User registered successfully.' };
    },
    login: async (username, password) => {
        console.log('Mock API call: POST /auth/login', { username, password });
        return { success: true, message: 'User logged in successfully.', userId: 'user-123' };
    },

    // --- User Profile & Onboarding ---
    saveUserDetails: async (userId, details) => {
        console.log('Mock API call: POST /user/details', { userId, details });
        const planCreationDate = new Date().toISOString().slice(0, 10);
        return { success: true, message: 'Details saved, plans generated.', planCreationDate };
    },
    getProfile: async () => {
        console.log('Mock API call: GET /user/profile/me');
        return {
            success: true,
            data: {
                name: 'John Doe',
                age: 30,
                gender: 'Male',
                email: 'john.doe@example.com',
                height_cm: 180,
                weight_kg: 85,
                goals: 'Build muscle and lose fat',
                workoutPerWeek: 4,
                workoutDuration: 1.5,
                sleepHours: 7,
                stressLevel: 'Medium',
                dislikedFoods: 'Broccoli, Olives',
                allergies: 'Peanuts',
                healthConditions: 'None',
                medications: 'None'
            }
        };
    },

    // --- Diet ---
    generateDietPlan: async (goal) => {
        console.log('Mock API call: POST /diet/generate-plan', { goal });
        return {
            success: true,
            plan: 'High protein, moderate carbs, low fat. Example meals: Breakfast (oats with whey), Lunch (chicken salad), Dinner (salmon with vegetables).'
        };
    },
    logMeal: async (mealDescription) => {
        console.log('Mock API call: POST /diet/log', { mealDescription });
        return { success: true, message: `Logged meal: "${mealDescription}"` };
    },
    getDietHistory: async () => {
        console.log('Mock API call: GET /diet/logs/me');
        const today = new Date();
        const history = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            history.push({
                date: date.toISOString().slice(0, 10),
                meal: i % 2 === 0 ? 'Chicken & Veggies' : 'Protein Smoothie'
            });
        }
        return { success: true, history };
    },
    getWeeklyDietSummary: async () => {
        console.log('Mock API call: GET /diet/weekly-summary');
        return {
            success: true,
            summary: 'This week you consistently hit your protein goals. Keep it up!'
        };
    },

    // --- Workout ---
    generateWorkoutPlan: async (goal) => {
        console.log('Mock API call: POST /workout/generate-plan', { goal });
        return {
            success: true,
            plan: 'Monday (Chest/Triceps), Wednesday (Back/Biceps), Friday (Legs/Shoulders). Include cardio on off days.'
        };
    },
    logWorkout: async (workoutDescription) => {
        console.log('Mock API call: POST /workout/log', { workoutDescription });
        return { success: true, message: `Logged workout: "${workoutDescription}"` };
    },
    getWorkoutHistory: async () => {
        console.log('Mock API call: GET /workout/history/me');
        const today = new Date();
        const history = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            history.push({
                date: date.toISOString().slice(0, 10),
                workout: i % 3 === 0 ? 'Leg Day' : (i % 3 === 1 ? 'Upper Body' : 'Cardio')
            });
        }
        return { success: true, history };
    },

    // --- Progress & Analytics ---
    getWeeklyReport: async () => {
        console.log('Mock API call: GET /progress/weekly-report');
        return {
            success: true,
            report: 'Your weight has decreased by 0.5kg this week, and your bicep measurements have increased by 1cm. Great job!',
            analytics: {
                weightChange: -0.5,
                muscleGain: 1,
                consistency: '85%',
                caloriesBurned: 2500,
                areasForImprovement: ['Increase water intake', 'More consistent sleep schedule']
            }
        };
    },
    getWeightHistory: async () => {
        console.log('Mock API call: GET /progress/weight/me');
        const history = [];
        let currentWeight = 85.5;
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            history.push({
                date: date.toISOString().slice(0, 10),
                weight: parseFloat((currentWeight + (Math.random() * 0.5 - 0.25)).toFixed(1))
            });
        }
        return { success: true, history: history.reverse() };
    },

    // --- Rewards ---
    getRewardStatus: async () => {
        console.log('Mock API call: GET /reward/status/me');
        return {
            success: true,
            rewards: 'You have unlocked the "Consistent Lifter" badge for working out 5 days in a row!',
            points: 1500,
            achievements: [
                { name: 'Consistent Lifter', description: 'Worked out 5 days in a row!' },
                { name: 'Hydration Hero', description: 'Logged water intake for a week.' }
            ]
        };
    },

    // --- Calendar Daily Report ---
    getDailyReport: async (date) => {
        console.log('Mock API call: GET /report/daily', { date });
        const mockData = {
            '2025-08-03': {
                workout: 'Leg day: Squats 3x10, Deadlifts 3x5',
                meals: ['Breakfast: Protein shake', 'Lunch: Chicken and rice']
            },
            '2025-08-01': {
                workout: 'Chest day: Bench press 4x8',
                meals: ['Breakfast: Oats', 'Dinner: Salmon']
            },
            '2025-08-04': {
                workout: 'Cardio: 30 min run',
                meals: ['Breakfast: Eggs & Toast', 'Dinner: Salad']
            }
        };
        return mockData[date] || { workout: 'No workout logged.', meals: ['No meals logged.'] };
    }
};

export default mockApiClient;
