import { Suspense } from "react";
import Loading from "@/components/common/Loading";
import VerifyEmail from "@/components/verify-email";

const VerifyEmailPage = () => {
  return (
    <Suspense fallback={<Loading />}>
      <VerifyEmail />
    </Suspense>
  );
};

export default VerifyEmailPage;
