import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button, Spinner, TextField } from 'modules/shared/components/atoms';
import LogoLink from 'modules/shared/components/molecules/LogoLink/LogoLink';
import MobileShell from 'modules/shared/components/templates/MobileShell/MobileShell';
import { ROUTES } from 'modules/shared/constants/routes';
import { useAppDispatch, useAppSelector } from 'modules/shared/store/hooks';
import { isValidMobile, normalizePhone } from 'modules/shared/utils/validators';
import MyAppointmentCard from 'modules/booking/components/molecules/MyAppointmentCard/MyAppointmentCard';
import { selectClient } from 'modules/booking/store/bookingSlice';
import {
  loadAppointmentsByPhone,
  resetHistory,
  selectAppointments,
  selectHistory,
  selectQueriedClientName,
} from 'modules/booking/store/historySlice';

import './MyAppointmentsPage.scss';

const MyAppointmentsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { phone, hasQueried, isLoading, error } = useAppSelector(selectHistory);
  const appointments = useAppSelector(selectAppointments);
  const clientName = useAppSelector(selectQueriedClientName);
  const client = useAppSelector(selectClient);

  const [inputPhone, setInputPhone] = useState(client?.phone ?? '');
  const [touched, setTouched] = useState(false);
  const hasAutoQueried = useRef(false);

  // Con el cliente ya registrado en este dispositivo no hace falta preguntar.
  useEffect(() => {
    if (hasAutoQueried.current || !client || hasQueried) return;
    hasAutoQueried.current = true;
    void dispatch(loadAppointmentsByPhone(client.phone));
  }, [dispatch, client, hasQueried]);

  const phoneError = isValidMobile(inputPhone)
    ? undefined
    : 'Debe tener 10 dígitos y empezar por 3.';

  const handleSearch = () => {
    setTouched(true);
    if (!phoneError) void dispatch(loadAppointmentsByPhone(inputPhone));
  };

  const header = (
    <div className="bj-history__topbar">
      <LogoLink />
      <Link className="bj-history__back" to={ROUTES.BOOKING}>
        Reservar
      </Link>
    </div>
  );

  const total = appointments.length;

  return (
    <MobileShell header={header}>
      <div className="bj-history">
        <header className="bj-history__head">
          <h1 className="bj-history__title">Mis citas</h1>
          <p className="bj-history__subtitle">
            {hasQueried && clientName
              ? `Citas de ${clientName}.`
              : 'Consulta tus citas con el celular con el que reservaste.'}
          </p>
        </header>

        {/* El buscador queda siempre visible: así se puede consultar otro
            número sin tener que borrar los datos guardados. */}
        <form
          className="bj-history__search"
          onSubmit={(event) => {
            event.preventDefault();
            handleSearch();
          }}
        >
          <TextField
            label="Celular"
            addon="+57"
            placeholder="300 123 4567"
            value={inputPhone}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            enterKeyHint="search"
            error={touched ? phoneError : undefined}
            onChange={(event) => {
              setInputPhone(normalizePhone(event.target.value).slice(0, 10));
              if (hasQueried) dispatch(resetHistory());
            }}
          />
          <Button type="submit" size="lg" isBlock isLoading={isLoading}>
            Buscar mis citas
          </Button>
        </form>

        {error && (
          <p className="bj-history__error" role="alert">
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="bj-history__loading">
            <Spinner size="lg" />
          </div>
        ) : hasQueried && total === 0 ? (
          <div className="bj-history__empty">
            <p className="bj-history__empty-title">No encontramos citas</p>
            <p className="bj-history__empty-text">
              No hay reservas registradas con el número {phone}. Revisa que esté bien escrito.
            </p>
            <Button size="lg" onClick={() => navigate(ROUTES.BOOKING)}>
              Reservar una cita
            </Button>
          </div>
        ) : (
          total > 0 && (
            <>
              <div className="bj-history__list">
                {appointments.map((appointment) => (
                  <MyAppointmentCard key={appointment.id} appointment={appointment} />
                ))}
              </div>

              <p className="bj-history__note">
                ¿Necesitas cancelar o cambiar una cita? Escríbenos por WhatsApp y lo hacemos por
                ti.
              </p>
            </>
          )
        )}
      </div>
    </MobileShell>
  );
};

export default MyAppointmentsPage;
