import Banner from './componenets/banner';
import Buynow from './componenets/buynow';
import Guarantee from './componenets/guarantee';
import Pay from './componenets/ui/pay';
import Getstarted from './componenets/getstarted';
import Whysureimports from './componenets/whysureimports';
import Faq from './componenets/faq';
import CustomerTestimonials from './componenets/review';
import Browse from './componenets/browse';
import CustomerReviewGallery from './componenets/realreview';

export default function PhoneLanding() {
  return (
    <>
      <Banner />
      <Buynow />
      <Guarantee />
      <Pay />
      <Getstarted />
      <CustomerReviewGallery />
      <Whysureimports />
      <CustomerTestimonials />
      <Faq />
      <Browse />
    </>
  );
}
