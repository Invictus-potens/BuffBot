import type { Command } from "../commands/types.js";
import { setupCommand } from "../commands/setup.js";
import { planCreateCommand } from "../commands/planoCriar.js";
import { planListCommand } from "../commands/planList.js";
import { planDeleteCommand } from "../commands/planDelete.js";
import { planAddExerciseCommand } from "../commands/planAddExercise.js";
import { planViewCommand } from "../commands/planView.js";
import { planRemoveExerciseCommand } from "../commands/planRemoveExercise.js";
import { planReorderExercisesCommand } from "../commands/planReorderExercises.js";
import { planEditExerciseCommand } from "../commands/planEditExercise.js";
import { workoutStartCommand } from "../commands/workoutStart.js";
import { workoutLogCommand } from "../commands/workoutLog.js";
import { workoutFinishCommand } from "../commands/workoutFinish.js";
import { workoutDeleteCommand } from "../commands/workoutDelete.js";
import { workoutShareCommand } from "../commands/workoutShare.js";
import { progressStreakCommand } from "../commands/progressStreak.js";
import { progressPbsCommand } from "../commands/progressPbs.js";
import { workoutHistoryCommand } from "../commands/workoutHistory.js";
import { configUnitCommand } from "../commands/configUnit.js";
import { leaderboardCommand } from "../commands/leaderboard.js";
import { helpCommand } from "../commands/help.js";

export const commands: Command[] = [
	setupCommand,
	planCreateCommand,
	planListCommand,
	planDeleteCommand,
	planAddExerciseCommand,
	planViewCommand,
	planEditExerciseCommand,
	planRemoveExerciseCommand,
	planReorderExercisesCommand,
	workoutStartCommand,
	workoutLogCommand,
	workoutFinishCommand,
	workoutDeleteCommand,
	workoutShareCommand,
	workoutHistoryCommand,
	progressStreakCommand,
	progressPbsCommand,
	configUnitCommand,
	leaderboardCommand,
	helpCommand
];

export const commandMap = new Map(commands.map((command) => [command.data.name, command]));
