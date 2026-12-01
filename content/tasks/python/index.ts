import type { RemoteTask } from "../../../src/tasks/types.ts";
import { TASKS_01 } from "./ch01.ts";
import { TASKS_02 } from "./ch02.ts";
import { TASKS_03 } from "./ch03.ts";
import { TASKS_04 } from "./ch04.ts";
import { TASKS_05 } from "./ch05.ts";
import { TASKS_06 } from "./ch06.ts";
import { TASKS_07 } from "./ch07.ts";
import { TASKS_08 } from "./ch08.ts";
import { TASKS_09 } from "./ch09.ts";
import { TASKS_10 } from "./ch10.ts";
import { TASKS_11 } from "./ch11.ts";
import { TASKS_12 } from "./ch12.ts";
import { PYTHON_HINTS } from "./hints.ts";

const WITHOUT_HINTS: readonly RemoteTask[] = [
  ...TASKS_01,
  ...TASKS_02,
  ...TASKS_03,
  ...TASKS_04,
  ...TASKS_05,
  ...TASKS_06,
  ...TASKS_07,
  ...TASKS_08,
  ...TASKS_09,
  ...TASKS_10,
  ...TASKS_11,
  ...TASKS_12,
];

// Підказки лежать окремим файлом (hints.ts), щоб не чіпати файли глав: до кожного завдання додається поле hint
export const PYTHON_TASKS: readonly RemoteTask[] = WITHOUT_HINTS.map((t) => (PYTHON_HINTS[t.id] ? { ...t, hint: PYTHON_HINTS[t.id] } : t));
