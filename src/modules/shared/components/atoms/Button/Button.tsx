import type { ButtonHTMLAttributes, ReactNode } from 'react';

import Spinner from 'modules/shared/components/atoms/Spinner/Spinner';

import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  isBlock?: boolean;
  iconLeft?: ReactNode;
  children: ReactNode;
}

const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isBlock = false,
  iconLeft,
  children,
  className,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) => {
  const classes = [
    'bj-button',
    `bj-button--${variant}`,
    `bj-button--${size}`,
    isBlock ? 'bj-button--block' : '',
    isLoading ? 'bj-button--loading' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={disabled ?? isLoading} {...rest}>
      {isLoading ? (
        <Spinner size="sm" tone={variant === 'primary' ? 'dark' : 'gold'} />
      ) : (
        iconLeft && <span className="bj-button__icon">{iconLeft}</span>
      )}
      <span className="bj-button__label">{children}</span>
    </button>
  );
};

export default Button;
