"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface CheckoutButtonProps {
  courseId: string;
  courseTitle: string;
  pricePaise: number;
  isLoggedIn: boolean;
}

export function CourseCheckoutButton({
  courseId,
  isLoggedIn,
}: CheckoutButtonProps) {
  const router = useRouter();

  const handleEnrol = () => {
    const target = `/payment?courseId=${encodeURIComponent(courseId)}`;
    if (!isLoggedIn) {
      router.push(`/auth/signin?redirect=${encodeURIComponent(target)}`);
      return;
    }
    router.push(target);
  };

  return (
    <Button
      size="lg"
      className="w-full btn-primary-glow btn-shimmer"
      onClick={handleEnrol}
    >
      Enrol in Course Now
    </Button>
  );
}
