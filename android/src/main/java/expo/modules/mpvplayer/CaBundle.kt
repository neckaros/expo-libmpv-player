package expo.modules.mpvplayer

import android.content.Context
import android.util.Base64
import android.util.Log
import java.io.File
import java.security.KeyStore

/**
 * Android's trusted certificate authorities as one PEM file, for mpv's `tls-ca-file`.
 * libmpv verifies HTTPS certificates but can't read Android's own store: without this
 * file it opens no HTTPS URL. System authorities only, as Android trusts for apps.
 */
object CaBundle {
    private const val TAG = "MpvCaBundle"
    private var file: File? = null

    /** The file's path, written once per process: a system update may change the store. */
    @Synchronized
    fun path(context: Context): String? {
        file?.takeIf { it.exists() }?.let { return it.path }
        return try {
            val store = KeyStore.getInstance("AndroidCAStore").apply { load(null) }
            val pem = StringBuilder()
            for (alias in store.aliases()) {
                if (!alias.startsWith("system:")) continue
                val certificate = store.getCertificate(alias) ?: continue
                pem.append("-----BEGIN CERTIFICATE-----\n")
                    .append(Base64.encodeToString(certificate.encoded, Base64.DEFAULT))
                    .append("-----END CERTIFICATE-----\n")
            }
            val bundle = File(context.cacheDir, "mpv-ca-bundle.pem")
            val partial = File(context.cacheDir, "mpv-ca-bundle.pem.tmp")
            partial.writeText(pem.toString())
            check(partial.renameTo(bundle)) { "could not write ${bundle.name}" }
            file = bundle
            bundle.path
        } catch (e: Exception) {
            Log.e(TAG, "Could not write the certificate authorities: HTTPS will not open", e)
            null
        }
    }
}
