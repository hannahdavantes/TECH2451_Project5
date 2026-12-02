import { KinesisClient, PutRecordCommand } from "@aws-sdk/client-kinesis";

const STREAM_NAME = process.env.STREAM_NAME ?? "coupons";
const kinesis = new KinesisClient({});

export const handler = async (event) => {
  let coupon;
  try {
    coupon = JSON.parse(event.body ?? "{}");
  } catch {
    return response(400, { error: "Body must be valid JSON" });
  }

  if (!coupon.id) {
    return response(400, { error: "Coupon 'id' is required" });
  }

  const result = await kinesis.send(
    new PutRecordCommand({
      StreamName: STREAM_NAME,
      Data: Buffer.from(JSON.stringify(coupon)),
      PartitionKey: String(coupon.id),
    })
  );

  return response(200, {
    message: "Coupon event published to Kinesis",
    shardId: result.ShardId,
    sequenceNumber: result.SequenceNumber,
  });
};

const response = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
