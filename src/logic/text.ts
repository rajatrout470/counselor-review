/** Such as "1 student" or "3 activities". */
export function count(value: number, one: string, many = `${one}s`): string {
  return `${value.toLocaleString("en-US")} ${value === 1 ? one : many}`;
}

export function firstName({ name }: { name: string }): string {
  return name.split(" ")[0];
}
