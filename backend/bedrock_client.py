import boto3
import json
from botocore.config import Config
from config import settings

class BedrockClient:
    def __init__(self):
        # Validate model availability in region
        if settings.AWS_REGION not in ["us-east-1", "us-west-2", "eu-west-1", "ap-northeast-1"]:
            print(f"Warning: Claude Opus 4 may not be available in region {settings.AWS_REGION}.")

        self.client = boto3.client(
            "bedrock-runtime",
            region_name=settings.AWS_REGION,
            config=Config(
                read_timeout=300,
                connect_timeout=10,
                retries={"max_attempts": 3}
            )
        )
        self.model_id = settings.DEFAULT_MODEL_ID

    def invoke_model(self, prompt: str, system_prompt: str = None, max_tokens: int = 1024, model_id: str = None):
        """Invoke Bedrock model and return response with token usage"""

        model_id = model_id or self.model_id

        messages = [
            {"role": "user", "content": prompt}
        ]

        body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": max_tokens,
            "messages": messages
        }

        if system_prompt:
            body["system"] = system_prompt

        try:
            response = self.client.invoke_model(
                modelId=model_id,
                body=json.dumps(body)
            )

            response_body = json.loads(response.get("body").read())

            return {
                "response": response_body["content"][0]["text"],
                "input_tokens": response_body["usage"]["input_tokens"],
                "output_tokens": response_body["usage"]["output_tokens"],
                "stop_reason": response_body.get("stop_reason", "end_turn")
            }
        except Exception as e:
            raise Exception(f"Error invoking Bedrock model: {str(e)}")

    def calculate_cost(self, input_tokens: int, output_tokens: int):
        """Calculate cost based on token usage"""
        # Claude Opus 4 pricing
        input_cost_per_1k = 0.015
        output_cost_per_1k = 0.075

        input_cost = (input_tokens / 1000) * input_cost_per_1k
        output_cost = (output_tokens / 1000) * output_cost_per_1k

        return round(input_cost + output_cost, 6)
