export const validTransitions = {
  CREATED: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING"],
  PREPARING: ["COMPLETED"]
};