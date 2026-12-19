"use client";

import { useState } from "react";
import { Steps, Typography } from "@/lib/ui";

const { Paragraph } = Typography;

const STEPS = [
  {
    key: "account",
    title: "Account",
    description: "Your profile details",
    content: <Paragraph>Create the workspace owner account.</Paragraph>,
  },
  {
    key: "company",
    title: "Company",
    description: "Name your workspace",
    content: <Paragraph>Add the company name and billing profile.</Paragraph>,
  },
  {
    key: "review",
    title: "Review",
    description: "Confirm your settings",
    content: <Paragraph>Confirm the details, then continue in your app.</Paragraph>,
  },
];

export function StepsBasic() {
  const [step, setStep] = useState(1);

  return (
    <Steps
      name="docs-steps-basic"
      currentStep={step}
      onChange={setStep}
      config={{ locale: "en" }}
      steps={STEPS}
    />
  );
}
