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
import { HINTS_01 } from "./hints-ch01.ts";
import { HINTS_02 } from "./hints-ch02.ts";
import { HINTS_03 } from "./hints-ch03.ts";
import { HINTS_04 } from "./hints-ch04.ts";
import { HINTS_05 } from "./hints-ch05.ts";
import { HINTS_06 } from "./hints-ch06.ts";
import { HINTS_07 } from "./hints-ch07.ts";
import { HINTS_08 } from "./hints-ch08.ts";
import { HINTS_09 } from "./hints-ch09.ts";
import { HINTS_10 } from "./hints-ch10.ts";
import { HINTS_11 } from "./hints-ch11.ts";
import { HINTS_12 } from "./hints-ch12.ts";

// Необов'язкові підказки за id завдання: окремі файли hints-chNN.ts, щоб не змішувати їх з умовами й перевірками
const HINTS: Record<string, readonly string[]> = {
  ...HINTS_01,
  ...HINTS_02,
  ...HINTS_03,
  ...HINTS_04,
  ...HINTS_05,
  ...HINTS_06,
  ...HINTS_07,
  ...HINTS_08,
  ...HINTS_09,
  ...HINTS_10,
  ...HINTS_11,
  ...HINTS_12,
};

// Завдання курсу PHP: по одному на урок, крім уроку 105 (PDO: у пісочниці немає бази даних). Еталони: tests/solutions/php-chNN.mjs
const ALL: readonly RemoteTask[] = [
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

export const PHP_TASKS: readonly RemoteTask[] = ALL.map((t) => (HINTS[t.id] ? { ...t, help: HINTS[t.id] } : t));
