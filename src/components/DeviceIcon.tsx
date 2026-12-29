import {
  Camera,
  Gamepad2,
  HardDrive,
  Laptop,
  Monitor,
  Smartphone,
  Speaker,
  Tablet,
  Thermometer,
  Tv,
} from 'lucide-react';
import { DeviceType } from '../types/network';

interface DeviceIconProps {
  type: DeviceType;
  className?: string;
}

export function DeviceIcon({ type, className = 'w-4 h-4' }: DeviceIconProps) {
  switch (type) {
    case 'laptop':
      return <Laptop className={className} />;
    case 'tv':
      return <Tv className={className} />;
    case 'console':
      return <Gamepad2 className={className} />;
    case 'phone':
      return <Smartphone className={className} />;
    case 'nas':
      return <HardDrive className={className} />;
    case 'desktop':
      return <Monitor className={className} />;
    case 'tablet':
      return <Tablet className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'speaker':
      return <Speaker className={className} />;
    case 'iot':
    default:
      return <Thermometer className={className} />;
  }
}
