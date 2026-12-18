import AMapVector from './index.vue';
import { withInstall } from '~/utils';

export default withInstall(AMapVector, [
  'AMap.MouseTool',
  'AMap.PolygonEditor',
  'AMap.BezierCurveEditor',
  'AMap.RectangleEditor',
  'AMap.CircleEditor',
]);
