import type { FC } from 'react';
import { useLocation } from 'react-router';

import { Avatar, DropdownMenu } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

import { CalendarHeart, LayoutDashboard, LogIn, LogOut, UserPlus, UserRound } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 font-medium';

/** The header's account corner: signing up and in for a guest, the patient's own menu once signed in. */
export const AccountMenu: FC = () => {
  const { t } = useAppTranslation('clinic');
  const { currentUser, isAuthed, signOut } = useAuth();
  const { pathname, search } = useLocation();

  const name = currentUser?.name.trim() || currentUser?.email || '';
  const [initial] = name;
  /** Back to the page they were on, once they are in. */
  const next = `?next=${encodeURIComponent(`${pathname}${search}`)}`;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenu.Trigger
        aria-label={isAuthed ? t('account.open', { name }) : t('account.title')}
        className="hover:bg-wine/10 data-[state=open]:bg-wine/10 size-11 cursor-pointer rounded-full transition-colors"
      >
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <Avatar size="md">
              <Avatar.Image src={currentUser?.picture} alt="" />
              <Avatar.Fallback className="bg-wine text-sm font-bold text-white uppercase">{initial}</Avatar.Fallback>
            </Avatar>
          </Conditional.If>
          <Conditional.Else>
            <UserRound aria-hidden className="size-6" />
          </Conditional.Else>
        </Conditional>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content align="end" sideOffset={10} className="w-60">
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <DropdownMenu.Label className="px-3 py-2">
              <bdi className="text-fg block truncate text-sm font-bold">{name}</bdi>
              <bdi className="text-fg-muted block truncate text-xs font-normal">{currentUser?.email}</bdi>
            </DropdownMenu.Label>
            <DropdownMenu.Separator />
          </Conditional.If>
          <Conditional.Else>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}${next}`}>
                <UserPlus aria-hidden />
                {t('account.signUp')}
              </KitLink>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${next}`}>
                <LogIn aria-hidden className="rtl:-scale-x-100" />
                {t('account.signIn')}
              </KitLink>
            </DropdownMenu.Item>
          </Conditional.Else>
        </Conditional>
        <DropdownMenu.Item asChild className={ITEM}>
          <KitLink href={FULL_ROUTES_PATH.CLINIC.APPOINTMENTS}>
            <CalendarHeart aria-hidden />
            {t('account.appointments')}
          </KitLink>
        </DropdownMenu.Item>
        <DropdownMenu.Item asChild className={ITEM}>
          <KitLink href={FULL_ROUTES_PATH.CLINIC.DESK}>
            <LayoutDashboard aria-hidden />
            {t('account.desk')}
          </KitLink>
        </DropdownMenu.Item>
        <Conditional.If condition={isAuthed}>
          <DropdownMenu.Item onSelect={signOut} className={ITEM}>
            <LogOut aria-hidden className="rtl:-scale-x-100" />
            {t('account.signOut')}
          </DropdownMenu.Item>
        </Conditional.If>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
