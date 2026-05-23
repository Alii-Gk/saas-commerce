import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";

export default function OrderConfirmationEmail({
  customerName,
  orderId,
  total,
}: {
  customerName: string;
  orderId: string;
  total: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>تأیید سفارش {orderId}</Preview>
      <Body style={{ fontFamily: "Tahoma, sans-serif", backgroundColor: "#f6f6f6" }}>
        <Container style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
          <Heading>سلام {customerName}</Heading>
          <Text>سفارش شما با شناسه <b>{orderId}</b> ثبت شد.</Text>
          <Text>مبلغ: {total}</Text>
          <Text>متشکریم از خرید شما.</Text>
        </Container>
      </Body>
    </Html>
  );
}
