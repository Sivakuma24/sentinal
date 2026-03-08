"""
Review Demo: AI RCA Step (OpenRouter)
Stops after RCA and writes result to state.
"""

import os
import sys
from datetime import datetime

project_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
python_modules_path = os.path.join(project_root, "python_modules")
if python_modules_path not in sys.path:
    sys.path.insert(0, python_modules_path)

from openrouter_client import get_openrouter_client


config = {
    "name": "ReviewRCA",
    "type": "event",
    "description": "AI-powered root cause analysis (review demo)",
    "subscribes": ["alert.detected"],
    "emits": ["rca.completed"],
    "input": {
        "type": "object",
        "properties": {
            "id": {"type": "string"},
            "alertType": {"type": "string"},
            "severity": {"type": "string"},
            "timestamp": {"type": "string"},
            "metric": {"type": "string"},
            "currentValue": {"type": "number"},
            "threshold": {"type": "number"},
            "affectedResource": {"type": "string"},
            "logs": {"type": "array", "items": {"type": "string"}},
            "metadata": {"type": "object"},
        },
        "required": [
            "id",
            "alertType",
            "severity",
            "metric",
            "currentValue",
            "threshold",
            "affectedResource",
        ],
    },
    "flows": ["review-demo"],
}


async def handler(alert, context):
    context.logger.info("🧠 Review Demo: Starting RCA", {"alertId": alert["id"]})

    try:
        client = get_openrouter_client()

        analysis = await client.analyze_alert(
            alert_type=alert["alertType"],
            severity=alert["severity"],
            metric=alert["metric"],
            current_value=alert["currentValue"],
            threshold=alert["threshold"],
            affected_resource=alert["affectedResource"],
            logs=alert.get("logs", []),
            metadata=alert.get("metadata", {}),
        )

        rca_result = {
            "incidentId": alert["id"],
            "summary": analysis["summary"],
            "rootCause": analysis["root_cause"],
            "proposedFix": analysis["proposed_fix"],
            "riskLevel": analysis["risk_level"],
            "estimatedImpact": analysis["estimated_impact"],
            "analysisHighlights": analysis.get("analysis_highlights", []),
            "timestamp": datetime.now().isoformat(),
            "metadata": {
                "alertType": alert["alertType"],
                "severity": alert["severity"],
                **(alert.get("metadata") or {}),
            },
        }

        await context.state.set("rca-results", alert["id"], rca_result)
        await context.state.set("review-demo", "last-rca-id", alert["id"])
        await context.state.set("review-demo", "last-stage", "rca_completed")

        await context.emit({"topic": "rca.completed", "data": rca_result})

        context.logger.info("✅ RCA completed", {
            "incidentId": alert["id"],
            "riskLevel": rca_result["riskLevel"],
        })
    except Exception as error:
        context.logger.error("❌ RCA failed", {
            "alertId": alert.get("id"),
            "error": str(error),
        })
        raise
