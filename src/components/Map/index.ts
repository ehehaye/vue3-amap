import AMapMap from './index.vue';
import { withInstall } from '~/utils';

export { MAP_STYLES } from './map-style';
export type { MapStyle } from './map-style';

export default withInstall(AMapMap);
