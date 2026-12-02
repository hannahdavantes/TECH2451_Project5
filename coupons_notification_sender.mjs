import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const TOPIC_ARN = process.env.TOPIC_ARN;
const sns = new SNSClient({});

export const handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body ?? "{}");
  } catch {
    return response(400, { error: "Body must be valid JSON" });
  }

  const { couponId, message } = payload;
  if (!couponId || !message) {
    return response(400, { error: "'couponId' and 'message' are required" });
  }

  const result = await sns.send(
    new PublishCommand({
      TopicArn: TOPIC_ARN,
      Subject: "A new coupon is available",
      Message: `A new coupon is available\n\nCoupon ID: ${couponId}\nDetails: ${message}`,
    })
  );

  return response(200, {
    message: "Notification sent",
    messageId: result.MessageId,
  });
};

const response = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
