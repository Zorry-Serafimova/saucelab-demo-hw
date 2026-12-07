const PASSWORD = "secret_sauce";

const USERS = {
  standard: "standard_user",
  lockedOut: "locked_out_user",
  problem: "problem_user",
  performance: "performance_glitch_user",
  error: "error_user",
  visual: "visual_user",
};

const CAN_LOG_IN = [
  USERS.standard,
  USERS.problem,
  USERS.performance,
  USERS.error,
  USERS.visual,
];

export { PASSWORD, USERS, CAN_LOG_IN };
