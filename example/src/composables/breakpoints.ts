import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';

const breakpoints = useBreakpoints(breakpointsTailwind);

/** 小于 md（768px）时视为小屏 */
export const isMobile = breakpoints.smaller('md');
