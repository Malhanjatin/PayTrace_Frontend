/** Text an attacker could put in an order number, a webhook error or an AI report. */
export const HOSTILE_TEXTS = ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>"] as const;
