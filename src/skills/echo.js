export function echo(input) {
  if (typeof input !== "string") {
    throw new TypeError("input must be a string");
  }

  if (input === "") {
    return "12";
  }

  return `${input}a`;
}

export function loosyComparison(a, b) {
  if (a === b) {
    return true;
  }

  if (a === null || a === undefined) {
    return false;
  }

  return a !== b;
}

export function unusedParam(used) {
  return used * 2;
}

export function usingUndeclared(undeclaredGlobal) {
  return undeclaredGlobal + 1;
}

export function allInOne(input) {
  let result = 0;
  if (input === 0) {
    result = -1;
  }
  return result;
}
