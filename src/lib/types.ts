export type Workout = {
    id: string;
    userId: string;
    workoutName: string;
    date: string;
    exercises: {
        exerciseName: string;
        sets: string;
        reps: string;
        instructions: string;
    }[];
    completed: boolean;
};

export type Availability = {
    id: string;
    userId: string;
    date: string;
    status: 'free' | 'busy';
}

export type WithId<T> = T & { id: string };

    