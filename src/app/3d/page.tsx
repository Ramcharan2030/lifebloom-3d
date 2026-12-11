import { Tour } from "@/components/tour/Tour";
import {
  Amenities,
  Enquire,
  Faq,
  Footer,
  Highlights,
  Location,
  MasterPlan,
  Nav,
  Overview,
  Steps,
  Villas,
} from "@/components/Sections";

export const metadata = { title: "Walk it in 3D — A Life in Bloom" };

export default function Walk3D() {
  return (
    <>
      <Nav />
      <main>
        <Tour />
        <Overview />
        <Highlights />
        <Amenities />
        <MasterPlan />
        <Villas />
        <Location />
        <Steps />
        <Faq />
        <Enquire />
      </main>
      <Footer />
    </>
  );
}
