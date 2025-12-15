import ReactReconciler from 'react-reconciler';
import hostConfig from './hostConfig';

type HostConfigParam = Parameters<typeof ReactReconciler>[0];

const reconciler = ReactReconciler(hostConfig as unknown as HostConfigParam);

export default reconciler;
