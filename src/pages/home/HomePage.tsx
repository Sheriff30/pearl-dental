import { Closing, Doctors, FirstVisit, Hero, ImplantSection, PriceMenu, Questions } from '@views/home';

function HomePage() {
  return (
    <>
      <Hero />
      <Doctors />
      <PriceMenu />
      <FirstVisit />
      <ImplantSection />
      <Questions />
      <Closing />
    </>
  );
}

export default HomePage;
