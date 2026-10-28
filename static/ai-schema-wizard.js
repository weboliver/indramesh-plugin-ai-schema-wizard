import { Button as e, FormField as t, LucideIcon as n, SelectInput as r, api as i, injectPluginStyles as a, usePluginTranslation as o } from "@indramesh/plugin-api";
import { useEffect as s, useMemo as c, useRef as l, useState as u } from "react";
import { jsx as d, jsxs as f } from "react/jsx-runtime";
//#region ../plugins/ai-schema-wizard/frontend/locales/en.json
var p = {
	"entry.label": "Generate with AI",
	"entry.description": "Describe your schema in natural language and let AI generate the structure.",
	"examples.label": "Examples",
	"example.it_servers": "IT Servers",
	"example.employees": "Employees",
	"example.software_licenses": "Software Licenses",
	"example.office_equipment": "Office Equipment",
	"example.vendors_contracts": "Vendors & Contracts",
	"input.intro": "Describe what you want to track and how the items relate. The AI proposes ObjectTypes and attributes for you to review; nothing is saved yet.",
	"field.category": "Domain category (optional)",
	"category.auto": "Auto-detect (no preference)",
	"category.it_infrastructure": "IT Infrastructure",
	"category.hr_workforce": "HR & Workforce",
	"category.finance_procurement": "Finance & Procurement",
	"category.facilities_management": "Facilities Management",
	"category.software_asset_management": "Software Asset Management",
	"category.customer_relationship_management": "Customer Relationship Management",
	"category.compliance_risk": "Compliance & Risk",
	"field.description": "Description",
	"field.description_placeholder": "Example: I need to track servers with their hostname, IP address, OS, and CPU cores. Servers belong to racks in datacenters. I also need to track software licenses with vendor, expiry date, and cost.",
	"field.description_help": "At least 10 characters.",
	"notice.regenerate": "Generating again replaces the current draft.",
	"pending.title": "Generating schema",
	"pending.body": "This can take up to a minute. Going back or closing the wizard discards this request.",
	"action.generate": "Generate Schema",
	"error.try_again": "Try again",
	"error.edit": "Edit description",
	"error.timeout.title": "Generation took too long",
	"error.timeout.body": "The AI service did not answer in time. Your description is kept. Try again, or shorten the description.",
	"error.unreachable.title": "AI service unreachable",
	"error.unreachable.body": "The AI service could not be reached. Your description is kept. Try again in a moment.",
	"error.invalid_result.title": "No valid schema was generated",
	"error.invalid_result.body": "The AI response could not be turned into a valid schema. Your description is kept. Try again, or name the types and their relations more explicitly.",
	"error.rate_limited.title": "AI service is busy",
	"error.rate_limited.body": "The AI service is limiting requests. Your description is kept. Wait a moment, then try again.",
	"error.not_configured.title": "AI generation is unavailable",
	"error.not_configured.body": "AI generation is not set up correctly. Ask an administrator to check the AI configuration.",
	"error.permission.title": "Permission required",
	"error.permission.body": "You no longer have permission to generate schemas. Your description is kept. Ask an administrator for access.",
	"error.input_rejected.title": "Description not accepted",
	"error.input_rejected.body": "Use 10 to 2,000 characters, then try again.",
	"error.unexpected.title": "Generation failed",
	"error.unexpected.body": "The generation stopped unexpectedly. Your description is kept. Try again.",
	"styles.refused": "The AI input could not be styled, so it is not shown. Go back and choose another way to prepare your schema."
}, m = {
	"entry.label": "Mit KI generieren",
	"entry.description": "Beschreiben Sie Ihr Schema in natürlicher Sprache, und lassen Sie es von der KI generieren.",
	"examples.label": "Beispiele",
	"example.it_servers": "IT-Server",
	"example.employees": "Mitarbeiter",
	"example.software_licenses": "Softwarelizenzen",
	"example.office_equipment": "Büroausstattung",
	"example.vendors_contracts": "Lieferanten & Verträge",
	"input.intro": "Beschreiben Sie, was Sie verwalten möchten und wie die Einträge zusammenhängen. Die KI schlägt ObjectTypes und Attribute zur Prüfung vor; es wird noch nichts gespeichert.",
	"field.category": "Domänenkategorie (optional)",
	"category.auto": "Automatisch erkennen (keine Präferenz)",
	"category.it_infrastructure": "IT-Infrastruktur",
	"category.hr_workforce": "Personalwesen & Belegschaft",
	"category.finance_procurement": "Finanzen & Beschaffung",
	"category.facilities_management": "Facility-Management",
	"category.software_asset_management": "Software-Asset-Management",
	"category.customer_relationship_management": "Customer Relationship Management",
	"category.compliance_risk": "Compliance & Risiko",
	"field.description": "Beschreibung",
	"field.description_placeholder": "Beispiel: Ich möchte Server mit Hostname, IP-Adresse, Betriebssystem und CPU-Kernen verfolgen. Server gehören zu Racks in Rechenzentren. Außerdem muss ich Software-Lizenzen mit Anbieter, Ablaufdatum und Kosten verfolgen.",
	"field.description_help": "Mindestens 10 Zeichen.",
	"notice.regenerate": "Eine neue Generierung ersetzt den aktuellen Entwurf.",
	"pending.title": "Schema wird generiert",
	"pending.body": "Das kann bis zu einer Minute dauern. Zurück oder Schließen verwirft diese Anfrage.",
	"action.generate": "Schema generieren",
	"error.try_again": "Erneut versuchen",
	"error.edit": "Beschreibung ändern",
	"error.timeout.title": "Die Generierung dauerte zu lange",
	"error.timeout.body": "Der KI-Dienst hat nicht rechtzeitig geantwortet. Ihre Beschreibung bleibt erhalten. Versuchen Sie es erneut oder kürzen Sie die Beschreibung.",
	"error.unreachable.title": "KI-Dienst nicht erreichbar",
	"error.unreachable.body": "Der KI-Dienst war nicht erreichbar. Ihre Beschreibung bleibt erhalten. Versuchen Sie es gleich erneut.",
	"error.invalid_result.title": "Kein gültiges Schema generiert",
	"error.invalid_result.body": "Die KI-Antwort ließ sich nicht in ein gültiges Schema umsetzen. Ihre Beschreibung bleibt erhalten. Versuchen Sie es erneut oder nennen Sie Typen und Beziehungen genauer.",
	"error.rate_limited.title": "KI-Dienst ausgelastet",
	"error.rate_limited.body": "Der KI-Dienst begrenzt gerade Anfragen. Ihre Beschreibung bleibt erhalten. Warten Sie kurz und versuchen Sie es dann erneut.",
	"error.not_configured.title": "KI-Generierung nicht verfügbar",
	"error.not_configured.body": "Die KI-Generierung ist nicht korrekt eingerichtet. Bitten Sie einen Administrator, die KI-Konfiguration zu prüfen.",
	"error.permission.title": "Berechtigung erforderlich",
	"error.permission.body": "Sie dürfen keine Schemas mehr generieren. Ihre Beschreibung bleibt erhalten. Bitten Sie einen Administrator um Zugriff.",
	"error.input_rejected.title": "Beschreibung nicht akzeptiert",
	"error.input_rejected.body": "Verwenden Sie 10 bis 2.000 Zeichen und versuchen Sie es dann erneut.",
	"error.unexpected.title": "Generierung fehlgeschlagen",
	"error.unexpected.body": "Die Generierung wurde unerwartet abgebrochen. Ihre Beschreibung bleibt erhalten. Versuchen Sie es erneut.",
	"styles.refused": "Die KI-Eingabe konnte nicht gestaltet werden und wird daher nicht angezeigt. Gehen Sie zurück und wählen Sie eine andere Möglichkeit, Ihr Schema vorzubereiten."
}, h = {
	"entry.label": "Generar con IA",
	"entry.description": "Describa su esquema en lenguaje natural y deje que la IA genere la estructura.",
	"examples.label": "Ejemplos",
	"example.it_servers": "Servidores de TI",
	"example.employees": "Empleados",
	"example.software_licenses": "Licencias de software",
	"example.office_equipment": "Equipamiento de oficina",
	"example.vendors_contracts": "Proveedores y contratos",
	"input.intro": "Describa lo que quiere gestionar y cómo se relacionan los elementos. La IA propone ObjectTypes y atributos para que los revise; todavía no se guarda nada.",
	"field.category": "Categoría de dominio (opcional)",
	"category.auto": "Detección automática (sin preferencia)",
	"category.it_infrastructure": "Infraestructura de TI",
	"category.hr_workforce": "RR. HH. y personal",
	"category.finance_procurement": "Finanzas y compras",
	"category.facilities_management": "Gestión de instalaciones",
	"category.software_asset_management": "Gestión de activos de software",
	"category.customer_relationship_management": "Gestión de relaciones con clientes",
	"category.compliance_risk": "Cumplimiento y riesgo",
	"field.description": "Descripción",
	"field.description_placeholder": "Ejemplo: necesito registrar servidores con su nombre de host, dirección IP, sistema operativo y núcleos de CPU. Los servidores pertenecen a racks en centros de datos. También necesito registrar licencias de software con proveedor, fecha de caducidad y coste.",
	"field.description_help": "Al menos 10 caracteres.",
	"notice.regenerate": "Generar de nuevo sustituye el borrador actual.",
	"pending.title": "Generando esquema",
	"pending.body": "Esto puede tardar hasta un minuto. Volver o cerrar el asistente descarta esta solicitud.",
	"action.generate": "Generar esquema",
	"error.try_again": "Reintentar",
	"error.edit": "Editar descripción",
	"error.timeout.title": "La generación tardó demasiado",
	"error.timeout.body": "El servicio de IA no respondió a tiempo. Su descripción se conserva. Reintente o acorte la descripción.",
	"error.unreachable.title": "Servicio de IA inaccesible",
	"error.unreachable.body": "No se pudo contactar con el servicio de IA. Su descripción se conserva. Reintente en un momento.",
	"error.invalid_result.title": "No se generó un esquema válido",
	"error.invalid_result.body": "La respuesta de la IA no se pudo convertir en un esquema válido. Su descripción se conserva. Reintente o nombre los tipos y sus relaciones con más precisión.",
	"error.rate_limited.title": "El servicio de IA está ocupado",
	"error.rate_limited.body": "El servicio de IA está limitando las solicitudes. Su descripción se conserva. Espere un momento y vuelva a intentarlo.",
	"error.not_configured.title": "La generación con IA no está disponible",
	"error.not_configured.body": "La generación con IA no está configurada correctamente. Pida a un administrador que revise la configuración de IA.",
	"error.permission.title": "Permiso necesario",
	"error.permission.body": "Ya no tiene permiso para generar esquemas. Su descripción se conserva. Pida acceso a un administrador.",
	"error.input_rejected.title": "Descripción no aceptada",
	"error.input_rejected.body": "Use entre 10 y 2.000 caracteres y vuelva a intentarlo.",
	"error.unexpected.title": "La generación falló",
	"error.unexpected.body": "La generación se detuvo inesperadamente. Su descripción se conserva. Reintente.",
	"styles.refused": "No se pudo aplicar estilo a la entrada de IA, por lo que no se muestra. Vuelva atrás y elija otra forma de preparar su esquema."
}, g = {
	"entry.label": "Générer avec l'IA",
	"entry.description": "Décrivez votre schéma en langage naturel et laissez l'IA générer la structure.",
	"examples.label": "Exemples",
	"example.it_servers": "Serveurs informatiques",
	"example.employees": "Employés",
	"example.software_licenses": "Licences logicielles",
	"example.office_equipment": "Équipement de bureau",
	"example.vendors_contracts": "Fournisseurs et contrats",
	"input.intro": "Décrivez ce que vous souhaitez gérer et comment les éléments sont liés. L'IA propose des ObjectTypes et des attributs à valider ; rien n'est encore enregistré.",
	"field.category": "Catégorie de domaine (facultatif)",
	"category.auto": "Détection automatique (aucune préférence)",
	"category.it_infrastructure": "Infrastructure informatique",
	"category.hr_workforce": "RH et effectifs",
	"category.finance_procurement": "Finance et achats",
	"category.facilities_management": "Gestion des installations",
	"category.software_asset_management": "Gestion des actifs logiciels",
	"category.customer_relationship_management": "Gestion de la relation client",
	"category.compliance_risk": "Conformité et risques",
	"field.description": "Description",
	"field.description_placeholder": "Exemple : je dois suivre des serveurs avec leur nom d'hôte, leur adresse IP, leur système d'exploitation et leurs cœurs de CPU. Les serveurs appartiennent à des baies dans des centres de données. Je dois aussi suivre des licences logicielles avec le fournisseur, la date d'expiration et le coût.",
	"field.description_help": "Au moins 10 caractères.",
	"notice.regenerate": "Une nouvelle génération remplace le brouillon actuel.",
	"pending.title": "Génération du schéma",
	"pending.body": "Cela peut prendre jusqu'à une minute. Revenir en arrière ou fermer l'assistant annule cette requête.",
	"action.generate": "Générer le schéma",
	"error.try_again": "Réessayer",
	"error.edit": "Modifier la description",
	"error.timeout.title": "La génération a pris trop de temps",
	"error.timeout.body": "Le service d'IA n'a pas répondu à temps. Votre description est conservée. Réessayez ou raccourcissez la description.",
	"error.unreachable.title": "Service d'IA injoignable",
	"error.unreachable.body": "Le service d'IA n'a pas pu être joint. Votre description est conservée. Réessayez dans un instant.",
	"error.invalid_result.title": "Aucun schéma valide généré",
	"error.invalid_result.body": "La réponse de l'IA n'a pas pu être transformée en schéma valide. Votre description est conservée. Réessayez ou nommez plus précisément les types et leurs relations.",
	"error.rate_limited.title": "Le service d'IA est occupé",
	"error.rate_limited.body": "Le service d'IA limite les requêtes. Votre description est conservée. Patientez un instant, puis réessayez.",
	"error.not_configured.title": "La génération par IA n'est pas disponible",
	"error.not_configured.body": "La génération par IA n'est pas correctement configurée. Demandez à un administrateur de vérifier la configuration de l'IA.",
	"error.permission.title": "Autorisation requise",
	"error.permission.body": "Vous n'êtes plus autorisé à générer des schémas. Votre description est conservée. Demandez l'accès à un administrateur.",
	"error.input_rejected.title": "Description refusée",
	"error.input_rejected.body": "Utilisez entre 10 et 2 000 caractères, puis réessayez.",
	"error.unexpected.title": "La génération a échoué",
	"error.unexpected.body": "La génération s'est arrêtée de façon inattendue. Votre description est conservée. Réessayez.",
	"styles.refused": "La mise en forme de la saisie IA n'a pas pu être appliquée, elle n'est donc pas affichée. Revenez en arrière et choisissez un autre moyen de préparer votre schéma."
}, _ = {
	"entry.label": "Gerar com IA",
	"entry.description": "Descreva o seu esquema em linguagem natural e deixe a IA gerar a estrutura.",
	"examples.label": "Exemplos",
	"example.it_servers": "Servidores de TI",
	"example.employees": "Colaboradores",
	"example.software_licenses": "Licenças de software",
	"example.office_equipment": "Equipamento de escritório",
	"example.vendors_contracts": "Fornecedores e contratos",
	"input.intro": "Descreva o que pretende gerir e como os itens se relacionam. A IA propõe ObjectTypes e atributos para revisão; ainda não é guardado nada.",
	"field.category": "Categoria de domínio (opcional)",
	"category.auto": "Deteção automática (sem preferência)",
	"category.it_infrastructure": "Infraestrutura de TI",
	"category.hr_workforce": "RH e pessoal",
	"category.finance_procurement": "Finanças e compras",
	"category.facilities_management": "Gestão de instalações",
	"category.software_asset_management": "Gestão de ativos de software",
	"category.customer_relationship_management": "Gestão de relações com clientes",
	"category.compliance_risk": "Conformidade e risco",
	"field.description": "Descrição",
	"field.description_placeholder": "Exemplo: preciso de registar servidores com nome de anfitrião, endereço IP, sistema operativo e núcleos de CPU. Os servidores pertencem a racks em centros de dados. Também preciso de registar licenças de software com fornecedor, data de validade e custo.",
	"field.description_help": "Pelo menos 10 caracteres.",
	"notice.regenerate": "Gerar novamente substitui o rascunho atual.",
	"pending.title": "A gerar esquema",
	"pending.body": "Isto pode demorar até um minuto. Voltar ou fechar o assistente descarta este pedido.",
	"action.generate": "Gerar esquema",
	"error.try_again": "Tentar novamente",
	"error.edit": "Editar descrição",
	"error.timeout.title": "A geração demorou demasiado",
	"error.timeout.body": "O serviço de IA não respondeu a tempo. A sua descrição é mantida. Tente novamente ou encurte a descrição.",
	"error.unreachable.title": "Serviço de IA inacessível",
	"error.unreachable.body": "Não foi possível contactar o serviço de IA. A sua descrição é mantida. Tente novamente dentro de momentos.",
	"error.invalid_result.title": "Não foi gerado nenhum esquema válido",
	"error.invalid_result.body": "A resposta da IA não pôde ser convertida num esquema válido. A sua descrição é mantida. Tente novamente ou indique os tipos e as suas relações com mais precisão.",
	"error.rate_limited.title": "O serviço de IA está ocupado",
	"error.rate_limited.body": "O serviço de IA está a limitar pedidos. A sua descrição é mantida. Aguarde um momento e tente novamente.",
	"error.not_configured.title": "A geração com IA não está disponível",
	"error.not_configured.body": "A geração com IA não está configurada corretamente. Peça a um administrador para verificar a configuração de IA.",
	"error.permission.title": "Permissão necessária",
	"error.permission.body": "Já não tem permissão para gerar esquemas. A sua descrição é mantida. Peça acesso a um administrador.",
	"error.input_rejected.title": "Descrição não aceite",
	"error.input_rejected.body": "Use entre 10 e 2 000 caracteres e tente novamente.",
	"error.unexpected.title": "A geração falhou",
	"error.unexpected.body": "A geração parou inesperadamente. A sua descrição é mantida. Tente novamente.",
	"styles.refused": "Não foi possível aplicar estilo à entrada de IA, por isso não é apresentada. Volte atrás e escolha outra forma de preparar o seu esquema."
}, v = [
	{
		value: "IT Infrastructure",
		key: "category.it_infrastructure",
		label: "IT Infrastructure"
	},
	{
		value: "HR & Workforce",
		key: "category.hr_workforce",
		label: "HR & Workforce"
	},
	{
		value: "Finance & Procurement",
		key: "category.finance_procurement",
		label: "Finance & Procurement"
	},
	{
		value: "Facilities Management",
		key: "category.facilities_management",
		label: "Facilities Management"
	},
	{
		value: "Software Asset Management",
		key: "category.software_asset_management",
		label: "Software Asset Management"
	},
	{
		value: "Customer Relationship Management",
		key: "category.customer_relationship_management",
		label: "Customer Relationship Management"
	},
	{
		value: "Compliance & Risk",
		key: "category.compliance_risk",
		label: "Compliance & Risk"
	}
], y = [
	{
		id: "it_servers",
		key: "example.it_servers",
		label: "IT Servers",
		icon: "server",
		category: "IT Infrastructure",
		text: "I need to track servers with hostname, IP address, operating system, CPU cores, RAM in GB, and storage in GB. Servers belong to racks. Racks are located in datacenters."
	},
	{
		id: "employees",
		key: "example.employees",
		label: "Employees",
		icon: "users",
		category: "HR & Workforce",
		text: "I need to track employees with name, email, phone, department, job title, and hire date. Employees belong to departments. Each employee has a manager reference."
	},
	{
		id: "software_licenses",
		key: "example.software_licenses",
		label: "Software Licenses",
		icon: "monitor",
		category: "Software Asset Management",
		text: "I need to track software licenses with product name, vendor, license key, seat count, cost, purchase date, and expiry date. Licenses are assigned to employees."
	},
	{
		id: "office_equipment",
		key: "example.office_equipment",
		label: "Office Equipment",
		icon: "building-2",
		category: "Facilities Management",
		text: "I need to track office equipment like laptops, monitors, and printers with serial number, model, assigned user, purchase date, and warranty expiry."
	},
	{
		id: "vendors_contracts",
		key: "example.vendors_contracts",
		label: "Vendors & Contracts",
		icon: "file-text",
		category: "Finance & Procurement",
		text: "I need to track vendors with company name, contact person, email, phone, and service category. Each vendor has contracts with start date, end date, and value."
	}
], b = ".aiwiz-input{flex-direction:column;gap:16px;display:flex}.aiwiz-input .aiwiz-intro{max-width:65ch;color:hsl(var(--muted-foreground));margin:0;font-size:14px;line-height:20px}.aiwiz-input .aiwiz-examples{flex-direction:column;gap:8px;display:flex}.aiwiz-input .aiwiz-examples-label{color:hsl(var(--muted-foreground));margin:0;font-size:12px;font-weight:600;line-height:16px}.aiwiz-input .aiwiz-chips{flex-wrap:wrap;gap:8px;display:flex}.aiwiz-input .aiwiz-chip{border:1px solid hsl(var(--border));background:hsl(var(--background));min-height:32px;color:hsl(var(--foreground));cursor:pointer;border-radius:9999px;align-items:center;gap:4px;padding:8px 16px;font-size:12px;line-height:16px;display:inline-flex}.aiwiz-input .aiwiz-chip:disabled{opacity:.5;cursor:not-allowed}.aiwiz-input .aiwiz-chip:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}.aiwiz-input .aiwiz-chip svg{width:14px;height:14px}.aiwiz-input .aiwiz-field{flex-direction:column;gap:8px;display:flex}.aiwiz-input .aiwiz-label{color:hsl(var(--foreground));font-size:14px;font-weight:600;line-height:20px}.aiwiz-input .aiwiz-required{color:hsl(var(--destructive))}.aiwiz-input .aiwiz-textarea{border:1px solid hsl(var(--input));background:hsl(var(--background));width:100%;min-height:120px;color:hsl(var(--foreground));resize:vertical;border-radius:8px;padding:8px 16px;font-family:inherit;font-size:14px;line-height:20px}.aiwiz-input .aiwiz-textarea:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}.aiwiz-input .aiwiz-meta{color:hsl(var(--muted-foreground));justify-content:space-between;gap:8px;font-size:12px;line-height:16px;display:flex}.aiwiz-input .aiwiz-counter-warn{color:#b91c1c;font-weight:600}.dark .aiwiz-input .aiwiz-counter-warn{color:#f87171}.aiwiz-input .aiwiz-error{border:1px solid hsl(var(--destructive) / .3);background:hsl(var(--destructive) / .1);border-radius:8px;flex-direction:column;gap:8px;padding:16px;display:flex}.aiwiz-input .aiwiz-error-title{color:#b91c1c;outline:none;align-items:center;gap:8px;margin:0;font-size:14px;font-weight:600;line-height:20px;display:flex}.dark .aiwiz-input .aiwiz-error-title{color:#f87171}.aiwiz-input .aiwiz-error-title svg{width:16px;height:16px}.aiwiz-input .aiwiz-error-body{color:hsl(var(--foreground));margin:0;font-size:14px;line-height:20px}.aiwiz-input .aiwiz-error-actions{flex-wrap:wrap;gap:8px;display:flex}.aiwiz-input .aiwiz-pending{align-items:flex-start;gap:8px;display:flex}.aiwiz-input .aiwiz-pending-title{color:hsl(var(--foreground));margin:0;font-size:14px;font-weight:600;line-height:20px}.aiwiz-input .aiwiz-pending-body{color:hsl(var(--muted-foreground));margin:0;font-size:12px;line-height:16px}.aiwiz-input .aiwiz-spinner{width:16px;height:16px;color:hsl(var(--muted-foreground));flex:none}.aiwiz-input .aiwiz-actions{justify-content:flex-end;align-items:center;gap:8px;display:flex}.aiwiz-input .aiwiz-notice{min-width:0;color:hsl(var(--muted-foreground));overflow-wrap:anywhere;flex:1;margin:0;font-size:12px;line-height:16px}.aiwiz-input .aiwiz-styles-refused{border:1px solid hsl(var(--border));background:hsl(var(--muted));color:hsl(var(--foreground));border-radius:8px;padding:16px;font-size:14px;line-height:20px}@media (prefers-reduced-motion:no-preference){.aiwiz-input .aiwiz-spinner{animation:1s linear infinite aiwiz-spin}}@keyframes aiwiz-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@media (width<=480px){.aiwiz-input .aiwiz-actions,.aiwiz-input .aiwiz-error-actions{flex-direction:column;align-items:stretch}}", x = 2e3, S = "plugins/ai-schema-wizard/generate", C = "plugins/ai-schema-wizard/status", w = 55e3, T = /* @__PURE__ */ new Set([
	"timeout",
	"unreachable",
	"invalid_result",
	"rate_limited",
	"input_rejected",
	"unexpected"
]);
function E(e) {
	return T.has(e);
}
var D = {
	timeout: {
		titleKey: "error.timeout.title",
		title: "Generation took too long",
		bodyKey: "error.timeout.body",
		body: "The AI service did not answer in time. Your description is kept. Try again, or shorten the description."
	},
	unreachable: {
		titleKey: "error.unreachable.title",
		title: "AI service unreachable",
		bodyKey: "error.unreachable.body",
		body: "The AI service could not be reached. Your description is kept. Try again in a moment."
	},
	invalid_result: {
		titleKey: "error.invalid_result.title",
		title: "No valid schema was generated",
		bodyKey: "error.invalid_result.body",
		body: "The AI response could not be turned into a valid schema. Your description is kept. Try again, or name the types and their relations more explicitly."
	},
	rate_limited: {
		titleKey: "error.rate_limited.title",
		title: "AI service is busy",
		bodyKey: "error.rate_limited.body",
		body: "The AI service is limiting requests. Your description is kept. Wait a moment, then try again."
	},
	not_configured: {
		titleKey: "error.not_configured.title",
		title: "AI generation is unavailable",
		bodyKey: "error.not_configured.body",
		body: "AI generation is not set up correctly. Ask an administrator to check the AI configuration."
	},
	permission: {
		titleKey: "error.permission.title",
		title: "Permission required",
		bodyKey: "error.permission.body",
		body: "You no longer have permission to generate schemas. Your description is kept. Ask an administrator for access."
	},
	input_rejected: {
		titleKey: "error.input_rejected.title",
		title: "Description not accepted",
		bodyKey: "error.input_rejected.body",
		body: "Use 10 to 2,000 characters, then try again."
	},
	unexpected: {
		titleKey: "error.unexpected.title",
		title: "Generation failed",
		bodyKey: "error.unexpected.body",
		body: "The generation stopped unexpectedly. Your description is kept. Try again."
	}
};
function O(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function k(e) {
	return String(e ?? "").slice(0, x);
}
function A(e) {
	return String(e ?? "").trim().length >= 10;
}
function j(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 1800;
}
function M(e, t) {
	let n = Number.isFinite(e) && e > 0 ? Math.floor(e) : 0, r = (e) => {
		try {
			return new Intl.NumberFormat(t).format(e);
		} catch {
			return String(e);
		}
	};
	return `${r(n)}/${r(x)}`;
}
function N(e) {
	return O(e) ? {
		description: k(e.description ?? ""),
		category: typeof e.category == "string" && e.category !== "" ? e.category : null
	} : {
		description: "",
		category: null
	};
}
function P(e) {
	let t = e?.response?.status, n = e?.response?.data?.detail?.code;
	return t === 401 ? null : t === 403 ? "permission" : t === 429 ? "rate_limited" : t === 503 ? "not_configured" : t === 504 ? "timeout" : t === 502 ? "unreachable" : t === 422 ? n === "input_rejected" ? "input_rejected" : "invalid_result" : t === 500 || e?.response ? "unexpected" : e?.code === "ECONNABORTED" || e?.code === "ETIMEDOUT" ? "timeout" : "unreachable";
}
function F(e) {
	if (!O(e) || !O(e.draft)) return null;
	let t = {
		draft: e.draft,
		warnings: Array.isArray(e.warnings) ? e.warnings.filter((e) => typeof e == "string") : []
	};
	return typeof e.suggestedName == "string" && e.suggestedName !== "" && (t.suggestedName = e.suggestedName), t;
}
function I({ requestScope: e, send: t, persist: n, onEvent: r } = {}) {
	let i = null;
	function a() {
		return i !== null;
	}
	async function o(o = {}) {
		if (a()) return {
			ok: !1,
			reason: "pending"
		};
		let s = String(o.description ?? "");
		if (!A(s) || !e || typeof e.beginAttempt != "function") return {
			ok: !1,
			reason: "invalid"
		};
		let c = typeof o.category == "string" && o.category !== "" ? o.category : null;
		typeof n == "function" && n({
			description: s,
			category: c
		});
		let l = e.beginAttempt();
		i = l;
		let u;
		try {
			u = await t({
				description: s.trim(),
				category: c
			}, {
				signal: l?.signal,
				timeout: w,
				skipRateLimitRetry: !0
			});
		} catch (e) {
			if (i === l && (i = null), l?.signal?.aborted) return {
				ok: !1,
				reason: "aborted"
			};
			let t = P(e);
			return t === null ? {
				ok: !1,
				reason: "ignored"
			} : typeof l?.isCurrent != "function" || !l.isCurrent() ? {
				ok: !1,
				reason: "stale"
			} : (typeof l.reportError == "function" && l.reportError(e), typeof r == "function" && r({
				type: "error",
				code: t
			}), {
				ok: !1,
				reason: "error",
				code: t
			});
		}
		if (i === l && (i = null), typeof l?.isCurrent != "function" || !l.isCurrent()) return {
			ok: !1,
			reason: "stale"
		};
		let d = F(u);
		return d ? (l.acceptDraft(d), typeof r == "function" && r({
			type: "accepted",
			data: d
		}), {
			ok: !0,
			data: d
		}) : {
			ok: !1,
			reason: "stale"
		};
	}
	return {
		generate: o,
		isPending: a
	};
}
//#endregion
//#region ../plugins/ai-schema-wizard/frontend/SchemaWizardInput.jsx
var L = "ai-schema-wizard";
function R() {
	let { i18n: e } = o(L);
	return e?.resolvedLanguage || e?.language || void 0;
}
function z({ inputState: p = null, onInputStateChange: m, hasDraft: h = !1, requestScope: g }) {
	let { t: _ } = o(L), C = R(), w = c(() => N(p), []), [T, O] = u(w.description), [P, F] = u(w.category ?? ""), [z, B] = u("idle"), [V, H] = u(null), [U, W] = u(!1), G = l(null), K = l(null), q = l(!0);
	s(() => {
		let e = a(L, "input", b), t = typeof document < "u" ? document.querySelector("style[data-plugin-owner=\"ai-schema-wizard\"][data-plugin-style=\"input\"]") : null;
		return (!e?.ok || t && t.sheet === null) && W(!0), () => e?.release?.();
	}, []);
	let J = l(m);
	J.current = m;
	let Y = l(null);
	Y.current === null && (Y.current = I({
		requestScope: g,
		send: (e, t) => i.post(S, e, t).then((e) => e.data),
		persist: (e) => J.current?.(e),
		onEvent: (e) => {
			q.current && (e.type === "error" ? (B("error"), H(e.code)) : e.type === "accepted" && (B("idle"), H(null)));
		}
	}));
	let X = Y.current;
	s(() => {
		let e = N(p);
		O(e.description), F(e.category ?? "");
	}, [p]), s(() => (q.current = !0, () => {
		q.current = !1;
	}), []), s(() => {
		G.current?.focus();
	}, []), s(() => {
		z === "error" && K.current?.focus();
	}, [z]);
	let Z = () => {
		z === "error" && (B("idle"), H(null));
	}, ee = A(T) && z !== "pending", Q = async () => {
		if (z === "pending") return;
		B("pending"), H(null);
		let e = await X.generate({
			description: T,
			category: P || null
		});
		q.current && (e.ok || e.reason !== "error" && e.reason !== "aborted" && e.reason !== "stale" && B("idle"));
	}, te = () => {
		Z(), requestAnimationFrame(() => {
			let e = G.current;
			if (!e) return;
			e.focus();
			let t = e.value.length;
			e.setSelectionRange(t, t);
		});
	}, ne = (e) => {
		z !== "pending" && (O(k(e.text)), F(e.category), Z(), requestAnimationFrame(() => G.current?.focus()));
	}, $ = V ? D[V] : null;
	return U ? /* @__PURE__ */ d("div", {
		className: "aiwiz-input",
		"data-testid": "aiwiz-input",
		children: /* @__PURE__ */ d("div", {
			className: "aiwiz-styles-refused",
			role: "alert",
			"data-testid": "aiwiz-styles-refused",
			children: _("styles.refused", "The AI input could not be styled, so it is not shown. Go back and choose another way to prepare your schema.")
		})
	}) : /* @__PURE__ */ f("div", {
		className: "aiwiz-input",
		"data-testid": "aiwiz-input",
		children: [
			/* @__PURE__ */ d("p", {
				className: "aiwiz-intro",
				"data-testid": "aiwiz-intro",
				children: _("input.intro", "Describe what you want to track and how the items relate. The AI proposes ObjectTypes and attributes for you to review; nothing is saved yet.")
			}),
			/* @__PURE__ */ f("div", {
				className: "aiwiz-examples",
				"data-testid": "aiwiz-examples",
				children: [/* @__PURE__ */ d("p", {
					className: "aiwiz-examples-label",
					children: _("examples.label", "Examples")
				}), /* @__PURE__ */ d("div", {
					className: "aiwiz-chips",
					children: y.map((e) => /* @__PURE__ */ f("button", {
						type: "button",
						className: "aiwiz-chip",
						"data-testid": `aiwiz-example-${e.id}`,
						disabled: z === "pending",
						onClick: () => ne(e),
						children: [/* @__PURE__ */ d(n, {
							name: e.icon,
							"aria-hidden": "true"
						}), /* @__PURE__ */ d("span", { children: _(e.key, e.label) })]
					}, e.id))
				})]
			}),
			/* @__PURE__ */ d(t, {
				id: "aiwiz-category",
				label: _("field.category", "Domain category (optional)"),
				children: /* @__PURE__ */ d(r, {
					id: "aiwiz-category",
					"data-testid": "aiwiz-category",
					value: P,
					disabled: z === "pending",
					onChange: (e) => {
						F(e.target.value), Z();
					},
					placeholder: _("category.auto", "Auto-detect (no preference)"),
					options: v.map((e) => ({
						value: e.value,
						label: _(e.key, e.label)
					}))
				})
			}),
			/* @__PURE__ */ f("div", {
				className: "aiwiz-field",
				children: [
					/* @__PURE__ */ f("label", {
						htmlFor: "aiwiz-description",
						className: "aiwiz-label",
						children: [
							_("field.description", "Description"),
							" ",
							/* @__PURE__ */ d("span", {
								className: "aiwiz-required",
								"aria-hidden": "true",
								children: "*"
							})
						]
					}),
					/* @__PURE__ */ d("textarea", {
						ref: G,
						id: "aiwiz-description",
						"data-testid": "aiwiz-description",
						className: "aiwiz-textarea",
						rows: 6,
						value: T,
						maxLength: x,
						readOnly: z === "pending",
						"aria-readonly": z === "pending" ? "true" : void 0,
						"aria-required": "true",
						"aria-describedby": "aiwiz-description-help aiwiz-description-counter",
						placeholder: _("field.description_placeholder", "Describe the data you want to track…"),
						onChange: (e) => {
							O(k(e.target.value)), Z();
						}
					}),
					/* @__PURE__ */ f("div", {
						className: "aiwiz-meta",
						children: [/* @__PURE__ */ d("span", {
							id: "aiwiz-description-help",
							className: "aiwiz-help",
							children: _("field.description_help", "At least 10 characters.")
						}), /* @__PURE__ */ d("span", {
							id: "aiwiz-description-counter",
							"data-testid": "aiwiz-counter",
							className: `aiwiz-counter${j(T.length) ? " aiwiz-counter-warn" : ""}`,
							children: M(T.length, C)
						})]
					})
				]
			}),
			z === "error" && $ && /* @__PURE__ */ f("div", {
				className: "aiwiz-error",
				role: "alert",
				"data-testid": "aiwiz-error",
				children: [
					/* @__PURE__ */ f("p", {
						ref: K,
						tabIndex: -1,
						className: "aiwiz-error-title",
						"data-testid": "aiwiz-error-title",
						children: [/* @__PURE__ */ d(n, {
							name: "circle-alert",
							"aria-hidden": "true"
						}), _($.titleKey, $.title)]
					}),
					/* @__PURE__ */ d("p", {
						className: "aiwiz-error-body",
						children: _($.bodyKey, $.body)
					}),
					/* @__PURE__ */ f("div", {
						className: "aiwiz-error-actions",
						children: [E(V) && /* @__PURE__ */ d(e, {
							type: "button",
							variant: "outline",
							size: "sm",
							className: "h-auto min-h-8 whitespace-normal font-semibold",
							"data-testid": "aiwiz-retry",
							onClick: Q,
							children: _("error.try_again", "Try again")
						}), /* @__PURE__ */ d(e, {
							type: "button",
							variant: "outline",
							size: "sm",
							className: "h-auto min-h-8 whitespace-normal font-semibold",
							"data-testid": "aiwiz-edit",
							onClick: te,
							children: _("error.edit", "Edit description")
						})]
					})
				]
			}),
			z === "pending" ? /* @__PURE__ */ f("div", {
				className: "aiwiz-pending",
				role: "status",
				"aria-live": "polite",
				"data-testid": "aiwiz-pending",
				children: [/* @__PURE__ */ d(n, {
					name: "loader-circle",
					className: "aiwiz-spinner",
					"aria-hidden": "true"
				}), /* @__PURE__ */ f("div", { children: [/* @__PURE__ */ d("p", {
					className: "aiwiz-pending-title",
					children: _("pending.title", "Generating schema")
				}), /* @__PURE__ */ d("p", {
					className: "aiwiz-pending-body",
					children: _("pending.body", "This can take up to a minute. Going back or closing the wizard discards this request.")
				})] })]
			}) : z === "error" ? null : /* @__PURE__ */ f("div", {
				className: "aiwiz-actions",
				children: [h && /* @__PURE__ */ d("p", {
					className: "aiwiz-notice",
					"data-testid": "aiwiz-regenerate-notice",
					children: _("notice.regenerate", "Generating again replaces the current draft.")
				}), /* @__PURE__ */ d(e, {
					type: "button",
					variant: "primary",
					size: "sm",
					className: "aiwiz-generate h-auto min-h-8 whitespace-normal font-semibold",
					"data-testid": "aiwiz-generate",
					disabled: !ee,
					onClick: Q,
					children: _("action.generate", "Generate Schema")
				})]
			})
		]
	});
}
//#endregion
//#region ../plugins/ai-schema-wizard/frontend/index.jsx
var B = "ai-schema-wizard", V = "ai-schema-wizard:generate";
async function H() {
	try {
		return (await i.get(C))?.data?.available === !0;
	} catch {
		return !1;
	}
}
var U = {
	translations: {
		en: p,
		de: m,
		es: h,
		fr: g,
		pt: _
	},
	schemaWizardEntries: [{
		id: "generate-schema",
		label: "Generate with AI",
		labelKey: "entry.label",
		description: "Describe your schema in natural language and let AI generate the structure.",
		descriptionKey: "entry.description",
		icon: "sparkles",
		permission: V,
		isAvailable: H,
		component: z
	}]
};
//#endregion
export { B as PLUGIN_NAME, U as default };
