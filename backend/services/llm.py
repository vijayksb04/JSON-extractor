import os

from langchain_huggingface import (
    ChatHuggingFace,
    HuggingFaceEndpoint
)

from config import Config


class LLMService:
    _model = None

    @classmethod
    def get_model(cls):
        """
        Returns a singleton instance of the LLM.
        The model is loaded only once during the application's lifetime.
        """

        if cls._model is None:
            endpoint = HuggingFaceEndpoint(
                repo_id=Config.MODEL_REPO,
                task="text-generation",
                huggingfacehub_api_token=Config.HUGGINGFACEHUB_API_TOKEN,
                max_new_tokens=Config.MAX_NEW_TOKENS,
                temperature=Config.TEMPERATURE,
                top_p=Config.TOP_P,
                repetition_penalty=Config.REPETITION_PENALTY,
            )

            cls._model = ChatHuggingFace(
                llm=endpoint
            )

        return cls._model


def get_llm():
    """
    Helper function to retrieve the initialized LLM.
    """

    return LLMService.get_model()