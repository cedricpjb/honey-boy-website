import { z } from "zod";

// Use Zod's interpreter from the start. Its dynamic-code probe violates
// the production script policy even when the library catches the exception.
z.config({ jitless: true });
