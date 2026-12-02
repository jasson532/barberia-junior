import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Icon, Spinner } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import MobileShell from 'modules/shared/components/templates/MobileShell/MobileShell';
import {
  BARBER_QUERY_PARAM,
  ROUTES,
  WHATSAPP_TOKEN_PARAM,
} from 'modules/shared/constants/routes';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { formatDateLong } from 'modules/shared/utils/datetime';
import { formatCurrency } from 'modules/shared/utils/formatters';
import { parseWhatsAppToken } from 'modules/shared/utils/whatsappToken';
import ClientGreeting from 'modules/booking/components/molecules/ClientGreeting/ClientGreeting';
import BarberPicker from 'modules/booking/components/organisms/BarberPicker/BarberPicker';
import BookingSheet from 'modules/booking/components/organisms/BookingSheet/BookingSheet';
import ClientIdentityForm from 'modules/booking/components/organisms/ClientIdentityForm/ClientIdentityForm';
import DayStrip from 'modules/booking/components/organisms/DayStrip/DayStrip';
import SlotPicker from 'modules/booking/components/organisms/SlotPicker/SlotPicker';
import {
  applyWhatsAppIdentity,
  forgetClient,
  identifyClient,
  loadBookingEntry,
  loadDaySlots,
  loadOpenDays,
  selectActiveBarber,
  selectBarber,
  selectBookingState,
  selectDay,
  selectSelectedSlot,
  selectSlot,
  selectSlotGroups,
  submitBooking,
} from 'modules/booking/store/bookingSlice';

import './BookingPage.scss';

const BookingPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hasInitialized = useRef(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const {
    business,
    barbers,
    openDays,
    draft,
    client,
    prefill,
    confirmation,
    loadingEntry,
    loadingDays,
    loadingSlots,
    isSubmitting,
    error,
  } = useAppSelector(selectBookingState);

  const activeBarber = useAppSelector(selectActiveBarber);
  const slotGroups = useAppSelector(selectSlotGroups);
  const selectedSlot = useAppSelector(selectSelectedSlot);

  // Arranque: datos del negocio, barbero del enlace e identidad de WhatsApp.
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    void dispatch(loadBookingEntry());

    const identity = parseWhatsAppToken(searchParams.get(WHATSAPP_TOKEN_PARAM));
    if (identity) dispatch(applyWhatsAppIdentity(identity));

    const barberFromLink = searchParams.get(BARBER_QUERY_PARAM);
    if (barberFromLink) dispatch(selectBarber(barberFromLink));
  }, [dispatch, searchParams]);

  /**
   * Con un solo barbero no se pide elegirlo. Es una regla continua, no un
   * efecto de la carga inicial: "No soy yo" vacía el borrador y hay que
   * volver a aplicarla, o la agenda nunca aparece.
   */
  useEffect(() => {
    const onlyBarber = barbers.length === 1 ? barbers[0] : undefined;
    if (onlyBarber && !draft.barberId) dispatch(selectBarber(onlyBarber.id));
  }, [dispatch, barbers, draft.barberId]);

  // La agenda depende del barbero: cada uno tiene su horario.
  useEffect(() => {
    if (!client || !draft.barberId || !business) return;
    void dispatch(
      loadOpenDays({ barberId: draft.barberId, horizonDays: business.bookingHorizonDays }),
    );
  }, [dispatch, client, draft.barberId, business]);

  useEffect(() => {
    if (!draft.barberId || !draft.date) return;
    void dispatch(loadDaySlots({ barberId: draft.barberId, date: draft.date }));
  }, [dispatch, draft.barberId, draft.date]);

  useEffect(() => {
    if (confirmation) {
      navigate(`${ROUTES.BOOKING_CONFIRMED}/${confirmation.appointmentId}`, { replace: true });
    }
  }, [confirmation, navigate]);

  const handleSelectSlot = useCallback(
    (slotStart: string) => {
      dispatch(selectSlot(slotStart));
      setIsSheetOpen(true);
    },
    [dispatch],
  );

  const handleCloseSheet = useCallback(() => setIsSheetOpen(false), []);

  const topbar = (
    <div className="bj-booking__topbar">
      <LogoLink />
    </div>
  );

  if (loadingEntry && !business) {
    return (
      <MobileShell header={topbar}>
        <div className="bj-booking__loading">
          <Spinner size="lg" />
          <p>Cargando la agenda…</p>
        </div>
      </MobileShell>
    );
  }

  if (error && !business) {
    return (
      <MobileShell header={topbar}>
        <div className="bj-booking__loading">
          <p className="bj-booking__error">{error}</p>
        </div>
      </MobileShell>
    );
  }

  // Puerta de entrada: sin cliente registrado no se muestra la agenda.
  if (!client) {
    return (
      <MobileShell header={topbar}>
        <ClientIdentityForm
          prefill={prefill}
          onSubmit={(identity) => dispatch(identifyClient(identity))}
        />
      </MobileShell>
    );
  }

  const showBarberPicker = barbers.length > 1;
  let stepNumber = 0;

  return (
    <MobileShell header={topbar}>
      <div className="bj-booking">
        <ClientGreeting client={client} onForget={() => dispatch(forgetClient())} />

        <header className="bj-booking__hero">
          <p className="bj-booking__eyebrow">Reserva en línea</p>
          <h1 className="bj-booking__title">
            Tu corte,
            <br />
            a tu hora.
          </h1>
          {business && (
            <p className="bj-booking__price">
              {formatCurrency(activeBarber?.basePrice ?? business.basePrice)}
              <span> · pagas en el local</span>
            </p>
          )}
        </header>

        {showBarberPicker && (
          <section className="bj-booking__section">
            <h2 className="bj-booking__section-title">
              <span className="bj-booking__step">{++stepNumber}</span>
              Elige tu barbero
            </h2>
            <BarberPicker
              barbers={barbers}
              selectedBarberId={draft.barberId}
              onSelect={(barberId) => dispatch(selectBarber(barberId))}
            />
          </section>
        )}

        {draft.barberId && (
          <section className="bj-booking__section">
            <h2 className="bj-booking__section-title">
              <span className="bj-booking__step">{++stepNumber}</span>
              Elige el día
            </h2>
            <DayStrip
              days={openDays}
              selectedDate={draft.date}
              isLoading={loadingDays}
              onSelect={(date) => dispatch(selectDay(date))}
            />
          </section>
        )}

        {draft.date && (
          <section className="bj-booking__section">
            <h2 className="bj-booking__section-title">
              <span className="bj-booking__step">{++stepNumber}</span>
              Elige la hora
            </h2>
            <p className="bj-booking__day-label">{formatDateLong(draft.date)}</p>
            <SlotPicker
              groups={slotGroups}
              selectedSlotStart={draft.slotStart}
              isLoading={loadingSlots}
              onSelect={handleSelectSlot}
            />
          </section>
        )}

        <Link className="bj-booking__history" to={ROUTES.MY_APPOINTMENTS}>
          <span className="bj-booking__history-icon">
            <Icon name="calendar-check" size={22} />
          </span>
          <span className="bj-booking__history-text">
            <strong>Mis citas</strong>
            <small>Consulta el estado de tus reservas</small>
          </span>
          <span className="bj-booking__history-arrow">
            <Icon name="arrow-right" size={20} />
          </span>
        </Link>
      </div>

      {activeBarber && selectedSlot && draft.date && (
        <BookingSheet
          isOpen={isSheetOpen}
          onClose={handleCloseSheet}
          client={client}
          barber={activeBarber}
          slot={selectedSlot}
          date={draft.date}
          isSubmitting={isSubmitting}
          errorMessage={error}
          onConfirm={() => void dispatch(submitBooking())}
        />
      )}
    </MobileShell>
  );
};

export default BookingPage;
