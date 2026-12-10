/**
 * LUMINA DASHBOARD - INSTALADOR
 * Dashboard Profissional para Hubitat Elevation
 * Copyright © 2024-2026 Domótika Ambientes Inteligentes LTDA
 */

definition(
    name: "Lumina Dashboard - Instalador",
    namespace: "domotika",
    author: "Domótika",
    description: "Instala e atualiza o Lumina Dashboard - Dashboard profissional com glassmorphism para Hubitat",
    category: "Convenience",
    iconUrl: "",
    iconX2Url: "",
    iconX3Url: "",
    documentationLink: "https://luminadashboards.dev.br",
    importUrl: "https://raw.githubusercontent.com/Domotika/lumina/main/hubitat-apps/LuminaInstaller_PT.groovy"
)

preferences {
    page(name: "mainPage")
    page(name: "installPage")
    page(name: "updatePage")
    page(name: "generateLinkPage")
    page(name: "aboutPage")
}

@groovy.transform.Field static final String LUMINA_FILENAME = "Lumina.html"
// ponytail: o instalador descobre a ÚLTIMA versão via GitHub API (releases/latest) em vez de
// tag hardcoded. Assim o usuário NUNCA mais precisa re-importar o instalador a cada release —
// só rodar "Verificar Atualizações". Fallback para tag fixa se a API/GitHub falhar.
@groovy.transform.Field static final String FALLBACK_VERSION = "2.0.26"
@groovy.transform.Field static final String GITHUB_API_URL = "https://api.github.com/repos/Domotika/lumina/releases/latest"

def getLatestTag() {
    try {
        def params = [uri: GITHUB_API_URL, contentType: "application/json", timeout: 30]
        def tag = ""
        httpGet(params) { resp ->
            if (resp.status == 200) {
                def data = resp.data
                if (data instanceof Map && data.tag_name) { tag = data.tag_name.toString() }
            }
        }
        return tag
    } catch (e) {
        log.error "Erro ao buscar última versão: ${e.message}"
        return ""
    }
}

def resolveTag() {
    def tag = getLatestTag()
    return (tag && tag.startsWith("v")) ? tag : FALLBACK_VERSION
}

def mainPage() {
    dynamicPage(name: "mainPage", title: "", install: true, uninstall: true) {
        section {
            paragraph """
                <style>
                    .lumina-header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); padding: 30px; border-radius: 15px; text-align: center; margin-bottom: 20px; }
                    .lumina-title { font-size: 28px; font-weight: 300; color: white; margin: 0; letter-spacing: 3px; }
                    .lumina-subtitle { font-size: 12px; color: rgba(255,255,255,0.6); margin-top: 8px; letter-spacing: 1px; }
                    .lumina-card { background: #f8f9fa; border-radius: 10px; padding: 20px; margin: 10px 0; border-left: 4px solid #0f3460; }
                    .lumina-status { display: inline-block; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
                    .status-installed { background: #d4edda; color: #155724; }
                    .status-not-installed { background: #f8d7da; color: #721c24; }
                </style>
                <div class="lumina-header">
                    <h1 class="lumina-title">LUMINA</h1>
                    <p class="lumina-subtitle">DASHBOARD PROFISSIONAL PARA HUBITAT</p>
                </div>
                <div class="lumina-card" style="border-left-color:#dc3545;"><strong>⚠️ IMPORTANTE:</strong> depois de instalar/atualizar, role até o fim desta página e clique em <strong>Done</strong> para salvar este app. Sem isso ele não fica salvo no hub.</div>
            """
        }
        section("📊 Status") {
            def installed = isLuminaInstalled()
            def installedFile = findInstalledLumina()
            def statusClass = installed ? "status-installed" : "status-not-installed"
            def statusText = installed ? "INSTALADO" : "NÃO INSTALADO"
            paragraph """
                <div class="lumina-card">
                    <strong>Status do Dashboard:</strong>
                    <span class="lumina-status ${statusClass}">${statusText}</span><br><br>
                    ${installed ? "<strong>Arquivo:</strong> ${installedFile?.name}<br><br>" : ""}
                    <strong>Versão Disponível:</strong> ${resolveTag()}
                </div>
            """
            if (installed && installedFile) {
                def hubIP = location.hubs[0].getDataValue("localIP") ?: "IP-DO-SEU-HUB"
                def fileName = installedFile.name
                paragraph """
                    <div class="lumina-card" style="border-left-color: #28a745;">
                        <strong>🔗 Acesse seu dashboard:</strong><br>
                        <a href="http://${hubIP}/local/${fileName}" target="_blank">http://${hubIP}/local/${fileName}</a>
                    </div>
                """
            }
        }
        section("⚡ Ações") {
            if (!isLuminaInstalled()) {
                href "installPage", title: "📥 Instalar Lumina Dashboard", description: "Baixar e instalar o dashboard", style: "external"
            } else {
                href "updatePage", title: "🔄 Verificar Atualizações", description: "Baixar versão mais recente", style: "external"
            }
            href "generateLinkPage", title: "🔗 Gerar Link de Acesso", description: "Link pronto com configuração automática"
            href "aboutPage", title: "ℹ️ Sobre", description: "Informações"
        }
    }
}

def installPage() {
    dynamicPage(name: "installPage", title: "Instalar Lumina Dashboard", install: false, uninstall: false) {
        section {
            paragraph "<div class='lumina-card'><h3>📥 Instalando Lumina Dashboard</h3><p>Isso irá baixar o dashboard e salvar no File Manager do seu hub.</p></div>"
        }
        section {
            def result = downloadAndInstall()
            if (result.success) {
                def hubIP = location.hubs[0].getDataValue("localIP") ?: "IP-DO-SEU-HUB"
                paragraph """
                    <div class="lumina-card" style="border-left-color: #28a745;">
                        <h3>✅ Instalação Concluída!</h3>
                        <p>${result.message}</p>
                        <p>Acesse: <a href="http://${hubIP}/local/${LUMINA_FILENAME}" target="_blank">http://${hubIP}/local/${LUMINA_FILENAME}</a></p>
                        <p><strong>⚠️ Não esqueça:</strong> volte ao menu e clique Done!</p>
                    </div>
                """
            } else {
                paragraph "<div class='lumina-card' style='border-left-color: #dc3545;'><h3>❌ Falha na Instalação</h3><p>${result.message}</p></div>"
            }
        }
        section {
            href "mainPage", title: "← Voltar ao Menu", description: ""
        }
    }
}

def updatePage() {
    dynamicPage(name: "updatePage", title: "Atualizar Lumina Dashboard", install: false, uninstall: false) {
        section {
            paragraph "<div class='lumina-card'><h3>🔄 Verificando Atualizações</h3><p>Baixando versão mais recente...</p></div>"
        }
        section {
            def result = downloadAndInstall()
            if (result.success) {
                paragraph "<div class='lumina-card' style='border-left-color: #28a745;'><h3>✅ Atualização Concluída!</h3><p>${result.message}</p></div>"
            } else {
                paragraph "<div class='lumina-card' style='border-left-color: #dc3545;'><h3>❌ Falha na Atualização</h3><p>${result.message}</p></div>"
            }
        }
        section {
            href "mainPage", title: "← Voltar ao Menu", description: ""
        }
    }
}

def generateLinkPage() {
    dynamicPage(name: "generateLinkPage", title: "Gerar Link de Acesso", install: false, uninstall: false) {
        section {
            paragraph "<div class='lumina-card'><h3>🔗 Link de Acesso Automático</h3></div>"
            input "makerAppId", "text", title: "App ID do Maker API", required: true, submitOnChange: true
            input "makerToken", "text", title: "Access Token do Maker API", required: true, submitOnChange: true
        }
        if (makerAppId && makerToken) {
            section("✨ Seu Link de Acesso") {
                def link = generateAccessLink()
                paragraph "<div class='lumina-card' style='border-left-color: #28a745;'><textarea readonly style='width:100%; height:80px; font-size:11px;' onclick='this.select()'>${link}</textarea></div>"
            }
        }
        section {
            href "mainPage", title: "← Voltar ao Menu", description: ""
        }
    }
}

def generateAccessLink() {
    def hubIP = location.hubs[0].getDataValue("localIP") ?: "192.168.1.1"
    def installedFile = findInstalledLumina()
    def fileName = installedFile?.name ?: LUMINA_FILENAME
    def configMap = [hubIp: hubIP, appId: makerAppId, accessToken: makerToken]
    def jsonConfig = groovy.json.JsonOutput.toJson(configMap)
    def base64Config = jsonConfig.bytes.encodeBase64().toString()
    return "http://${hubIP}/local/${fileName}?config=${base64Config}"
}

def aboutPage() {
    dynamicPage(name: "aboutPage", title: "Sobre o Lumina", install: false, uninstall: false) {
        section {
            paragraph "<div class='lumina-header'><h1 class='lumina-title'>LUMINA</h1><p class='lumina-subtitle'>DASHBOARD PROFISSIONAL PARA HUBITAT</p></div>"
        }
        section("🏢 Desenvolvedor") {
            paragraph "<div class='lumina-card'><strong>Domótika Ambientes Inteligentes LTDA</strong><br>Balneário Camboriú - SC, Brasil<br><br><a href='https://domotika.com.br' target='_blank'>domotika.com.br</a></div>"
        }
        section {
            href "mainPage", title: "← Voltar ao Menu", description: ""
        }
    }
}

def isLuminaInstalled() {
    try {
        return findInstalledLumina() != null
    } catch (e) {
        log.error "Erro ao verificar instalação: ${e.message}"
        return false
    }
}

def findInstalledLumina() {
    try {
        def files = listFiles()
        return files?.find { it.name?.toLowerCase()?.contains("lumina") && it.name?.toLowerCase()?.endsWith(".html") }
    } catch (e) {
        log.error "Erro ao buscar Lumina: ${e.message}"
        return null
    }
}

def listFiles() {
    try {
        def params = [uri: "http://127.0.0.1:8080", path: "/hub/fileManager/json", contentType: "application/json", timeout: 30]
        def files = []
        httpGet(params) { resp ->
            if (resp.status == 200) {
                // resp.data é um mapa { files: [...], freeSpace: ... }, não um array
                def data = resp.data
                if (data instanceof Map && data.files instanceof List) {
                    files = data.files
                } else if (data instanceof List) {
                    files = data
                }
            }
        }
        return files
    } catch (e) {
        log.error "Erro ao listar arquivos: ${e.message}"
        return []
    }
}

def downloadAndInstall() {
    try {
        def tag = resolveTag()
        def rawUrl = "https://raw.githubusercontent.com/Domotika/lumina/${tag}/dist/index.html"
        log.info "Baixando Lumina Dashboard ${tag}..."
        def params = [uri: rawUrl, contentType: "text/plain", timeout: 60]
        def htmlContent = ""
        httpGet(params) { resp ->
            if (resp.status == 200) {
                htmlContent = resp.data.text
            } else {
                throw new Exception("Download retornou status ${resp.status}")
            }
        }
        if (!htmlContent || htmlContent.length() < 1000) {
            return [success: false, message: "Conteúdo baixado parece inválido"]
        }
        log.info "Baixou ${htmlContent.length()} bytes, salvando no File Manager..."
        def uploadResult = uploadFile(LUMINA_FILENAME, htmlContent)
        if (uploadResult) {
            log.info "Lumina Dashboard instalado com sucesso!"
            return [success: true, message: "Versão ${tag} instalada com sucesso! (${htmlContent.length()} bytes)"]
        } else {
            return [success: false, message: "Falha ao salvar arquivo no File Manager"]
        }
    } catch (e) {
        log.error "Falha na instalação: ${e.message}"
        return [success: false, message: "Erro: ${e.message}"]
    }
}

def uploadFile(String filename, String content) {
    try {
        uploadHubFile(filename, content.getBytes("UTF-8"))
        return true
    } catch (e) {
        log.error "Erro ao fazer upload: ${e.message}"
        return false
    }
}

def installed() {
    log.info "Lumina Installer instalado"
    initialize()
}

def updated() {
    log.info "Lumina Installer atualizado"
    initialize()
}

def initialize() {
    log.info "Lumina Installer inicializado - Versão ${resolveTag()}"
}

def uninstalled() {
    log.info "Lumina Installer desinstalado"
}
