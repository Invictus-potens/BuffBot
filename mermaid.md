erDiagram
    USERS ||--o| USER_SETTINGS : "possui"
    USERS ||--o{ WORKOUT_PLANS : "cria"
    USERS ||--o{ WORKOUT_SESSIONS : "realiza"
    USERS ||--o{ PERSONAL_BESTS : "conquista"
    
    WORKOUT_PLANS ||--o{ PLAN_EXERCISES : "contém"
    EXERCISES ||--o{ PLAN_EXERCISES : "é usado em"
    
    WORKOUT_SESSIONS ||--o{ EXERCISE_LOGS : "registra"
    EXERCISES ||--o{ EXERCISE_LOGS : "foi feito em"
    EXERCISES ||--o{ PERSONAL_BESTS : "referencia"

    USERS {
        string discord_id PK
        string username
        int current_streak
        timestamp last_workout_date
    }

    USER_SETTINGS {
        string discord_id PK, FK
        string preferred_unit
        boolean notifications_enabled
    }

    EXERCISES {
        int id PK
        string name
        string muscle_group
    }

    WORKOUT_PLANS {
        int id PK
        string discord_id FK
        string plan_name
    }

    PLAN_EXERCISES {
        int id PK
        int plan_id FK
        int exercise_id FK
        int target_sets
        int target_reps
        float target_load
    }

    WORKOUT_SESSIONS {
        int id PK
        string discord_id FK
        timestamp session_date
    }

    EXERCISE_LOGS {
        int id PK
        int session_id FK
        int exercise_id FK
        int actual_sets
        float actual_load
    }

    PERSONAL_BESTS {
        int id PK
        string discord_id FK
        int exercise_id FK
        float max_load
        timestamp achieved_at
    }