/** The form's address never names the job, so each tab remembers which one it is for. */
const KEY = "test-site-applying-to";

export const rememberJob = (id: string) => window.sessionStorage.setItem(KEY, id);
export const rememberedJob = () => window.sessionStorage.getItem(KEY);
