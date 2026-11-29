"use client";

import { motion } from "framer-motion";
import { WhatsAppIcon } from "./SocialIcons";

const WHATSAPP_NUMBER = "34678973988";
const DEFAULT_MESSAGE = "Hola, me gustaría hacer una consulta sobre vuestros regalos personalizados.";

export default function WhatsAppButton() {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

    return (
        <motion.a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escríbenos por WhatsApp"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, type: "spring", damping: 15, stiffness: 200 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg shadow-[#25D366]/30 flex items-center justify-center"
        >
            <WhatsAppIcon className="w-7 h-7" />
        </motion.a>
    );
}
