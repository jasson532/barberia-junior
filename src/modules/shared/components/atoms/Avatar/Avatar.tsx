import { initialsOf } from 'modules/shared/utils/formatters';

import './Avatar.scss';

export interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const Avatar = ({ name, imageUrl, size = 'md' }: AvatarProps) => (
  <span className={`bj-avatar bj-avatar--${size}`} aria-hidden="true">
    {imageUrl ? (
      <img className="bj-avatar__image" src={imageUrl} alt="" loading="lazy" />
    ) : (
      <span className="bj-avatar__initials">{initialsOf(name)}</span>
    )}
  </span>
);

export default Avatar;
